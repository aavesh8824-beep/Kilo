import ipaddress
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional
from urllib.parse import urljoin, urlparse

import httpx


class _SimpleHTMLAnalyzer(HTMLParser):
    def __init__(self, base_url: str) -> None:
        super().__init__()
        self.base_url = base_url
        self.base_host = (urlparse(base_url).hostname or "").lower()
        self.title_parts: List[str] = []
        self.in_title = False
        self.in_jsonld = False
        self.in_ignored = False
        self.jsonld_buffer: List[str] = []
        self.jsonld_items: List[Dict[str, Any]] = []
        self.in_nav = False
        self.in_anchor = False
        self.current_href: Optional[str] = None
        self.current_anchor_text: List[str] = []
        self.site_name: Optional[str] = None
        self.meta_description: Optional[str] = None
        self.contact_methods: List[Dict[str, str]] = []
        self.navigation: List[Dict[str, str]] = []
        self.ctas: List[str] = []
        self.internal_links: set[str] = set()
        self.visible_text_length = 0
        self._seen_contacts: set[tuple[str, str]] = set()
        self._seen_nav: set[tuple[str, str]] = set()
        self._seen_ctas: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]) -> None:
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        t = tag.lower()

        if t in {"script", "style", "noscript"}:
            if t == "script" and attr_map.get("type", "").lower() == "application/ld+json":
                self.in_jsonld = True
                self.jsonld_buffer = []
            else:
                self.in_ignored = True
            return

        if t == "title":
            self.in_title = True
        elif t == "nav":
            self.in_nav = True
        elif t == "meta":
            name = attr_map.get("name", "").lower()
            prop = attr_map.get("property", "").lower()
            content = attr_map.get("content", "").strip()
            if content:
                if prop == "og:site_name" and not self.site_name:
                    self.site_name = content
                if name == "description" and not self.meta_description:
                    self.meta_description = content
        elif t == "a":
            self.in_anchor = True
            self.current_href = attr_map.get("href", "").strip()
            self.current_anchor_text = []

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in {"style", "noscript"}:
            self.in_ignored = False
            return
        if t == "script":
            if self.in_jsonld:
                self.in_jsonld = False
                raw = "".join(self.jsonld_buffer).strip()
                if raw:
                    try:
                        parsed = json.loads(raw)
                        if isinstance(parsed, dict):
                            self.jsonld_items.append(parsed)
                        elif isinstance(parsed, list):
                            for item in parsed:
                                if isinstance(item, dict):
                                    self.jsonld_items.append(item)
                    except ValueError:
                        pass
            self.in_ignored = False
            return
        if t == "title":
            self.in_title = False
        elif t == "nav":
            self.in_nav = False
        elif t == "a" and self.in_anchor:
            self.in_anchor = False
            href = (self.current_href or "").strip()
            label = " ".join("".join(self.current_anchor_text).split()).strip()

            if href.lower().startswith("mailto:"):
                value = href[7:].split("?")[0].strip()
                key = ("email", value.lower())
                if value and key not in self._seen_contacts:
                    self._seen_contacts.add(key)
                    self.contact_methods.append({"type": "email", "value": value})
            elif href.lower().startswith("tel:"):
                value = href[4:].strip()
                key = ("phone", value)
                if value and key not in self._seen_contacts:
                    self._seen_contacts.add(key)
                    self.contact_methods.append({"type": "phone", "value": value})
            elif href and not href.startswith("#") and not href.lower().startswith("javascript:"):
                abs_url = urljoin(self.base_url, href)
                parsed = urlparse(abs_url)
                if parsed.scheme in {"http", "https"} and (parsed.hostname or "").lower() == self.base_host:
                    self.internal_links.add(abs_url.split("#")[0])
                if self.in_nav and label and len(self.navigation) < 25:
                    nav_key = (label.lower(), abs_url)
                    if nav_key not in self._seen_nav:
                        self._seen_nav.add(nav_key)
                        self.navigation.append({"label": label, "url": abs_url})

            if label and len(label) <= 60 and len(self.ctas) < 15:
                if re.search(
                    r"\b(get started|book|schedule|contact|demo|try|start|buy|sign up|learn more|quote)\b",
                    label,
                    re.I,
                ):
                    norm = label.lower()
                    if norm not in self._seen_ctas:
                        self._seen_ctas.add(norm)
                        self.ctas.append(label)

            self.current_href = None
            self.current_anchor_text = []

    def handle_data(self, data: str) -> None:
        if self.in_jsonld:
            self.jsonld_buffer.append(data)
            return
        if self.in_ignored:
            return
        stripped = data.strip()
        if stripped:
            self.visible_text_length += len(stripped)
        if self.in_title:
            self.title_parts.append(data)
        if self.in_anchor:
            self.current_anchor_text.append(data)


class WebsiteAnalyzer:
    BLOCKED_SCHEMES = {"file", "gopher", "ftp"}
    BLOCKED_HOSTS = {"localhost", "127.0.0.1", "0.0.0.0", "::1"}
    MAX_REDIRECTS = 5
    MAX_BYTES = 2_000_000

    def _is_safe_url(self, url: str) -> bool:
        try:
            parsed = urlparse(url)
        except Exception:
            return False
        if parsed.scheme not in {"http", "https"}:
            return False
        if parsed.scheme in self.BLOCKED_SCHEMES:
            return False
        hostname = (parsed.hostname or "").lower()
        if not hostname or hostname in self.BLOCKED_HOSTS:
            return False
        try:
            ip = ipaddress.ip_address(hostname)
            if ip.is_private or ip.is_loopback or ip.is_reserved or ip.is_link_local:
                return False
        except ValueError:
            pass
        if any(hostname.endswith(suffix) for suffix in [".local", ".internal", ".lan"]):
            return False
        if hostname in {"metadata.google.internal", "metadata"}:
            return False
        if parsed.port and parsed.port not in {80, 443}:
            return False
        return True

    async def _fetch_html(self, url: str) -> tuple[str, str, int]:
        current_url = url
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=False) as client:
            for _ in range(self.MAX_REDIRECTS + 1):
                if not self._is_safe_url(current_url):
                    raise ValueError("Redirect URL is not allowed for analysis")
                response = await client.get(
                    current_url,
                    headers={"User-Agent": "GrowthAI-WebsiteAnalyzer/1.0"},
                )
                if response.is_redirect:
                    location = response.headers.get("location")
                    if not location:
                        break
                    current_url = urljoin(current_url, location)
                    continue
                response.raise_for_status()
                return current_url, response.text[: self.MAX_BYTES], response.status_code
        raise ValueError("Too many redirects while analyzing URL")

    async def analyze(self, url: str) -> Dict[str, Any]:
        if not self._is_safe_url(url):
            raise ValueError("URL is not allowed for analysis")

        analyzed_at = datetime.now(timezone.utc).isoformat()
        result: Dict[str, Any] = {
            "url": url,
            "analyzed_at": analyzed_at,
            "business_name": None,
            "products": [],
            "services": [],
            "pricing": None,
            "locations": [],
            "contact_methods": [],
            "faqs": [],
            "ctas": [],
            "navigation": [],
            "testimonials": [],
            "structured_data": {},
            "opportunities": [],
            "bottlenecks": [],
            "raw_text_length": 0,
            "page_count": 1,
        }

        try:
            final_url, html, status_code = await self._fetch_html(url)
        except ValueError:
            raise
        except Exception as exc:
            result["fetch_error"] = str(exc)
            return result

        parser = _SimpleHTMLAnalyzer(final_url)
        parser.feed(html)

        title = " ".join("".join(parser.title_parts).split()).strip() or None
        result["final_url"] = final_url
        result["status_code"] = status_code
        result["title"] = title
        result["description"] = parser.meta_description
        result["business_name"] = parser.site_name or title
        result["contact_methods"] = parser.contact_methods
        result["navigation"] = parser.navigation
        result["ctas"] = parser.ctas
        result["raw_text_length"] = parser.visible_text_length
        result["page_count"] = max(1, len(parser.internal_links) or 1)

        if not parser.ctas:
            result["bottlenecks"].append("No clear call-to-action links detected")
            result["opportunities"].append("Add high-intent CTA buttons (Book Demo / Contact)")
        if not parser.contact_methods:
            result["bottlenecks"].append("No direct email or phone links detected")
            result["opportunities"].append("Expose direct email/phone contact methods")
        if not parser.meta_description:
            result["opportunities"].append("Add a meta description for SEO and conversion clarity")

        if parser.jsonld_items:
            result["structured_data"] = {"json_ld": parser.jsonld_items}
            for item in parser.jsonld_items:
                item_type = str(item.get("@type", "")).lower()
                if item_type == "product" and item.get("name"):
                    result["products"].append(item["name"])
                elif item_type == "service" and item.get("name"):
                    result["services"].append(item["name"])
                elif item_type == "faqpage" and isinstance(item.get("mainEntity"), list):
                    for q in item["mainEntity"]:
                        if isinstance(q, dict) and q.get("name"):
                            answer = q.get("acceptedAnswer") or {}
                            result["faqs"].append(
                                {
                                    "question": q.get("name"),
                                    "answer": answer.get("text") if isinstance(answer, dict) else None,
                                }
                            )
                elif item.get("address"):
                    result["locations"].append(item["address"])

        return result
