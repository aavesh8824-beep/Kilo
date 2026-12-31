import ipaddress
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional
from urllib.parse import urljoin, urlparse

import httpx

_CTA_PATTERN = re.compile(
    r"\b(get started|book(?: a)?(?: demo| call)?|schedule|contact(?: us)?|demo|try(?: free| now)?|"
    r"start(?: free| now)?|buy(?: now)?|shop(?: now)?|add to cart|checkout|order(?: now)?|"
    r"sign up|get quote|request quote|learn more|whatsapp|chat with us|inquire|enquire)\b",
    re.I,
)

_ECOMMERCE_CTA_TOKENS = [
    ("add to cart", "Add to Cart"),
    ("buy now", "Buy Now"),
    ("shop now", "Shop Now"),
    ("checkout", "Checkout"),
    ("order now", "Order Now"),
    ("contact us", "Contact Us"),
    ("book demo", "Book Demo"),
    ("get started", "Get Started"),
]

_WHATSAPP_RE = re.compile(
    r"(?:https?://)?(?:wa\.me/\d+|api\.whatsapp\.com/send\?[^\s\"'<>]+|whatsapp://send\?[^\s\"'<>]+)",
    re.I,
)
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_BAD_EMAIL_DOMAINS = (
    "example.com",
    "sentry.io",
    "wixpress.com",
    "w3.org",
    "schema.org",
    "googleapis.com",
    "cloudflare.com",
)
_BAD_EMAIL_EXT = (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js", ".woff", ".woff2")
_PHONE_RE = re.compile(
    r"(?:\+\d{1,3}[\s.-]?)(?:\(?\d{2,5}\)?[\s.-]?){2,4}\d{2,5}"
    r"|\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}"
)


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
        self.in_button = False
        self.in_heading = False
        self.current_heading_text: List[str] = []
        self.headings: List[str] = []
        self.image_alts: List[str] = []
        self._seen_headings: set[str] = set()
        self._seen_alts: set[str] = set()
        self.current_href: Optional[str] = None
        self.current_anchor_text: List[str] = []
        self.current_button_text: List[str] = []
        self.site_name: Optional[str] = None
        self.meta_description: Optional[str] = None
        self.og_description: Optional[str] = None
        self.contact_methods: List[Dict[str, str]] = []
        self.navigation: List[Dict[str, str]] = []
        self.ctas: List[str] = []
        self.internal_links: set[str] = set()
        self.visible_text_chunks: List[str] = []
        self.visible_text_length = 0
        self._seen_contacts: set[tuple[str, str]] = set()
        self._seen_nav: set[tuple[str, str]] = set()
        self._seen_ctas: set[str] = set()

    def _add_contact(self, kind: str, value: str) -> None:
        clean = value.strip()
        if not clean:
            return
        key = (kind, clean.lower())
        if key not in self._seen_contacts and len(self.contact_methods) < 15:
            self._seen_contacts.add(key)
            self.contact_methods.append({"type": kind, "value": clean})

    def _add_cta(self, label: str) -> None:
        clean = " ".join((label or "").split()).strip()
        if not clean or len(clean) > 60 or len(self.ctas) >= 18:
            return
        if _CTA_PATTERN.search(clean):
            norm = clean.lower()
            if norm not in self._seen_ctas:
                self._seen_ctas.add(norm)
                self.ctas.append(clean)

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
        elif t in {"h1", "h2", "h3"}:
            self.in_heading = True
            self.current_heading_text = []
        elif t == "img":
            alt = " ".join((attr_map.get("alt") or "").split()).strip()
            if 3 <= len(alt) <= 90 and len(self.image_alts) < 30:
                norm_alt = alt.lower()
                if norm_alt not in self._seen_alts and not any(
                    junk in norm_alt for junk in ("logo", "icon", "banner", "avatar", "arrow", "placeholder")
                ):
                    self._seen_alts.add(norm_alt)
                    self.image_alts.append(alt)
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
                if prop == "og:description" and not self.og_description:
                    self.og_description = content
        elif t == "a":
            self.in_anchor = True
            self.current_href = attr_map.get("href", "").strip()
            self.current_anchor_text = []
        elif t == "button":
            self.in_button = True
            self.current_button_text = []
            aria = attr_map.get("aria-label", "").strip()
            if aria:
                self._add_cta(aria)
        elif t == "input" and attr_map.get("type", "").lower() in {"submit", "button"}:
            val = attr_map.get("value", "").strip()
            if val:
                self._add_cta(val)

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
        elif t in {"h1", "h2", "h3"} and self.in_heading:
            self.in_heading = False
            h_txt = " ".join("".join(self.current_heading_text).split()).strip()
            if 3 <= len(h_txt) <= 100 and len(self.headings) < 25:
                norm_h = h_txt.lower()
                if norm_h not in self._seen_headings:
                    self._seen_headings.add(norm_h)
                    self.headings.append(h_txt)
            self.current_heading_text = []
        elif t == "nav":
            self.in_nav = False
        elif t == "button" and self.in_button:
            self.in_button = False
            label = " ".join("".join(self.current_button_text).split()).strip()
            if label:
                self._add_cta(label)
            self.current_button_text = []
        elif t == "a" and self.in_anchor:
            self.in_anchor = False
            href = (self.current_href or "").strip()
            label = " ".join("".join(self.current_anchor_text).split()).strip()

            href_low = href.lower()
            if href_low.startswith("mailto:"):
                value = href[7:].split("?")[0].strip()
                self._add_contact("email", value)
            elif href_low.startswith("tel:"):
                value = href[4:].strip()
                self._add_contact("phone", value)
            elif any(tok in href_low for tok in ("wa.me/", "api.whatsapp.com/", "whatsapp://")):
                self._add_contact("whatsapp", href)
                self._add_cta(label or "WhatsApp")
            elif href and not href.startswith("#") and not href_low.startswith("javascript:"):
                abs_url = urljoin(self.base_url, href)
                parsed = urlparse(abs_url)
                if parsed.scheme in {"http", "https"} and (parsed.hostname or "").lower() == self.base_host:
                    self.internal_links.add(abs_url.split("#")[0])
                if self.in_nav and label and len(self.navigation) < 25:
                    nav_key = (label.lower(), abs_url)
                    if nav_key not in self._seen_nav:
                        self._seen_nav.add(nav_key)
                        self.navigation.append({"label": label, "url": abs_url})

            if label:
                self._add_cta(label)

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
            if len(self.visible_text_chunks) < 500:
                self.visible_text_chunks.append(stripped)
        if self.in_title:
            self.title_parts.append(data)
        if self.in_heading:
            self.current_heading_text.append(data)
        if self.in_anchor:
            self.current_anchor_text.append(data)
        if self.in_button:
            self.current_button_text.append(data)


def _detect_platform(html: str, final_url: str) -> str:
    """Identifies the site builder/platform so recommendations respect real platform limits."""
    host = (urlparse(final_url).hostname or "").lower()
    low = html.lower()
    if "wed2c" in host or "wed2c" in low:
        return "WED2C"
    if "myshopify.com" in host or "cdn.shopify.com" in low or "shopify" in low:
        return "Shopify"
    if "woocommerce" in low or "wc-block" in low:
        return "WooCommerce"
    if "wixstatic.com" in low or "wix.com" in low:
        return "Wix"
    if "squarespace.com" in low or "static1.squarespace" in low:
        return "Squarespace"
    if "webflow.com" in low or "website-files.com" in low:
        return "Webflow"
    if "wp-content/" in low or "wp-includes/" in low:
        return "WordPress"
    if "__next" in low or "/_next/" in low:
        return "Next.js"
    return "Custom Website"


def _parse_json_object(raw: str) -> Optional[Dict[str, Any]]:
    if not raw:
        return None
    text = raw.strip()
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        return None
    try:
        parsed = json.loads(text[start : end + 1])
        return parsed if isinstance(parsed, dict) else None
    except ValueError:
        return None


async def _enrich_with_ai(
    business_name: str,
    url: str,
    platform: str,
    meta_desc: Optional[str],
    headings: List[str],
    image_alts: List[str],
    ctas: List[str],
    contact_methods: List[Dict[str, str]],
    visible_text: str,
) -> Optional[Dict[str, List[str]]]:
    """Uses the live AI gateway to produce deeply specific, business- & platform-aware audit insights."""
    try:
        from app.ai.gateway import ai_gateway
        from app.config import settings

        if settings.AI_PROVIDER == "mock":
            return None

        contact_types = sorted({c.get("type", "") for c in contact_methods if c.get("type")})
        snippet = " ".join(visible_text.split())[:2200]
        prompt = (
            "You are a sharp conversion & SEO auditor analyzing a real website.\n"
            "Return ONLY valid JSON with these exact keys (lists of concise strings, max 5 items each):\n"
            '{"products":[],"services":[],"bottlenecks":[],"opportunities":[]}\n\n'
            "Rules:\n"
            "- Extract ONLY REAL products/services visible in the headings, image alt tags, or text below. Never invent generic placeholders like 'Buy Now'.\n"
            f"- Respect the REAL limits of the detected platform ({platform}). For example, on WED2C or closed dropshipping builders do NOT recommend installing custom plugins, Stripe webhooks, or automated cart-recovery scripts—recommend realistic changes inside that platform or external WhatsApp/social/SEO steps.\n"
            "- Every bottleneck and opportunity MUST mention specific facts from THIS site.\n\n"
            f"URL: {url}\n"
            f"Business Name: {business_name}\n"
            f"Platform: {platform}\n"
            f"Meta Description: {meta_desc or 'MISSING'}\n"
            f"Contact Channels Found: {', '.join(contact_types) or 'NONE'}\n"
            f"CTAs Found: {', '.join(ctas[:12]) or 'NONE'}\n"
            f"Headings: {' | '.join(headings[:15]) or 'NONE'}\n"
            f"Image Alt Product Clues: {' | '.join(image_alts[:20]) or 'NONE'}\n"
            f"Visible Page Text: {snippet}\n"
        )
        resp = await ai_gateway.generate(
            prompt=prompt,
            max_tokens=650,
            temperature=0.25,
        )
        if not isinstance(resp, dict) or resp.get("error"):
            return None
        parsed = _parse_json_object(str(resp.get("text") or ""))
        if not parsed:
            return None
        out: Dict[str, List[str]] = {}
        for key in ("products", "services", "bottlenecks", "opportunities"):
            vals = parsed.get(key)
            if isinstance(vals, list):
                cleaned = [str(v).strip() for v in vals if str(v).strip()][:5]
                if cleaned:
                    out[key] = cleaned
        return out or None
    except Exception:
        return None


_JSON_PRODUCT_NAME_RE = re.compile(
    r'"(?:goods_name|product_name|spu_name|sku_name|title|name)"\s*:\s*"([^"\\]{12,140})"'
)
_BAD_PRODUCT_TOKENS = (
    "http",
    "wed2c",
    "shopify",
    "font",
    "css",
    "script",
    "sans-serif",
    "arial",
    "helvetica",
    "roboto",
    "cookie",
    "privacy policy",
    "terms of service",
    "refund policy",
    "shipping policy",
    "free shipping",
    "add to cart",
    "copyright",
    "all rights reserved",
    "the story of us",
    "new arrivals",
    "shop all",
    "contact us",
    "follow us",
    "english",
    "scroll to preview",
    "skip to content",
    "powered by",
    "click here",
    "learn more",
    "get started",
    "sign in",
    "sign up",
    "try for free",
    "start free trial",
    "no login needed",
    "watch demo",
    "see pricing",
    "view pricing",
    "book a call",
    "voice prompt",
    "preview each chapter",
    "free live preview",
    "autonomous revenue",
)


def _clean_product_label(raw: str, business_name: Optional[str] = None) -> Optional[str]:
    clean = " ".join(raw.replace("\\u0026", "&").replace("\\/", "/").split()).strip(" -|•,:")
    if len(clean) < 12 or len(clean) > 120:
        return None
    # Skip UI directional / helper prompts (e.g. "Scroll to preview each chapter ↓")
    if any(arrow in clean for arrow in ("↓", "→", "←", "↑", "▸", "▾", "❯")):
        return None
    # Skip trailing em-dash / incomplete clause fragments (e.g. "20 AI agent roles powered by 12 live tools —")
    if raw.strip().endswith(("—", "–", "...", "…")):
        return None
    # Skip full marketing tagline sentences (6+ words ending with a period or exclamation mark)
    if clean.endswith((".", "!")) and len(clean.split()) >= 6:
        return None
    low = clean.lower()
    if business_name and low == business_name.strip().lower():
        return None
    if any(tok in low for tok in _BAD_PRODUCT_TOKENS):
        return None
    if sum(ch.isalpha() for ch in clean) < 8:
        return None
    # Skip UI strings that look like URLs, IDs, or CSS/JSON fragments
    if any(sym in clean for sym in ("{", "}", "://", "px", ";")):
        return None
    # Trim overly long SEO-stuffed dropshipping titles cleanly at word boundary
    if len(clean) > 68:
        cut = clean[:68].rsplit(" ", 1)[0].strip(" -|•,:")
        if len(cut) >= 18:
            clean = cut
    return clean


def _extract_embedded_products(
    html: str,
    visible_chunks: List[str],
    image_alts: List[str],
    business_name: Optional[str] = None,
    limit: int = 12,
) -> List[str]:
    """Extracts real product names from embedded JSON, visible storefront cards, and image alts."""
    found: List[str] = []
    seen: set[str] = set()

    def _add(candidate: str) -> None:
        cleaned = _clean_product_label(candidate, business_name)
        if not cleaned:
            return
        key = cleaned.lower()[:32]
        if key in seen or len(found) >= limit:
            return
        seen.add(key)
        found.append(cleaned)

    # 1. Embedded JSON product fields (WED2C, Shopify, Next.js, WooCommerce)
    for match in _JSON_PRODUCT_NAME_RE.findall(html):
        _add(match)
        if len(found) >= limit:
            return found

    # 2. Visible text lines that immediately follow "Add to Cart" / storefront cards
    for idx, chunk in enumerate(visible_chunks):
        low = chunk.lower()
        if "add to cart" in low and idx + 1 < len(visible_chunks):
            _add(visible_chunks[idx + 1])
        elif len(chunk) >= 24 and not any(
            skip in low for skip in ("$", "€", "£", "¥", "shipping", "sign in", "cart", "search", "account")
        ):
            words = chunk.split()
            if 4 <= len(words) <= 22:
                _add(chunk)
        if len(found) >= limit:
            return found

    # 3. Descriptive image alt tags
    for alt in image_alts:
        if len(alt.split()) >= 3:
            _add(alt)
        if len(found) >= limit:
            return found

    return found


def _extract_fallback_contacts_and_ctas(html: str, parser: _SimpleHTMLAnalyzer) -> bool:
    """Fills gaps for JS-rendered / e-commerce storefronts (Wed2C, Shopify, Next.js)."""
    # 1. WhatsApp links inside inline scripts/attributes
    for wa in _WHATSAPP_RE.findall(html)[:3]:
        parser._add_contact("whatsapp", wa)

    # 2. Plain-text emails in visible text (avoid matching asset filenames / junk)
    visible_blob = " ".join(parser.visible_text_chunks)
    if not any(c["type"] == "email" for c in parser.contact_methods):
        for email in _EMAIL_RE.findall(visible_blob):
            low = email.lower()
            if any(low.endswith(ext) for ext in _BAD_EMAIL_EXT):
                continue
            domain = low.split("@")[-1]
            if any(bad in domain for bad in _BAD_EMAIL_DOMAINS):
                continue
            parser._add_contact("email", email)
            if len(parser.contact_methods) >= 10:
                break

    # 3. Plain-text phone numbers in visible text if none found via tel:
    if not any(c["type"] == "phone" for c in parser.contact_methods):
        for phone in _PHONE_RE.findall(visible_blob):
            digits = re.sub(r"\D+", "", phone)
            if 10 <= len(digits) <= 15:
                parser._add_contact("phone", phone.strip())
                break

    # 4. E-commerce / JS storefront CTA detection in full HTML when DOM <a>/<button> missed them
    html_low = html.lower()
    is_ecommerce = any(k in html_low for k in ("add to cart", "checkout", "shopping cart", "shopify", "woocommerce", "wed2c"))
    if len(parser.ctas) < 2:
        for needle, display in _ECOMMERCE_CTA_TOKENS:
            if needle in html_low and display.lower() not in parser._seen_ctas:
                parser._seen_ctas.add(display.lower())
                parser.ctas.append(f"{display} (storefront)")
                if len(parser.ctas) >= 8:
                    break
    return is_ecommerce


def _build_deep_audit(
    final_url: str,
    html: str,
    platform: str,
    title: Optional[str],
    meta_desc: Optional[str],
    ctas: List[str],
    contact_methods: List[Dict[str, str]],
    visible_text: str,
    business_name: Optional[str],
) -> Dict[str, Any]:
    """Deterministic, zero-hallucination deep conversion, trust, OG-preview & lead-capture audit."""
    low = html.lower()
    vis_low = (visible_text or "").lower()
    parsed = urlparse(final_url)

    def _meta(attr_key: str, attr_val: str) -> Optional[str]:
        pat = re.compile(
            rf'<meta[^>]+{attr_key}=["\']{re.escape(attr_val)}["\'][^>]+content=["\']([^"\']*)["\']'
            rf'|<meta[^>]+content=["\']([^"\']*)["\'][^>]+{attr_key}=["\']{re.escape(attr_val)}["\']',
            re.I,
        )
        m = pat.search(html)
        if not m:
            return None
        return (m.group(1) or m.group(2) or "").strip()

    og_title = _meta("property", "og:title")
    og_image = _meta("property", "og:image")
    og_w_raw = _meta("property", "og:image:width")
    og_h_raw = _meta("property", "og:image:height")
    twitter_card = _meta("name", "twitter:card")
    twitter_site = _meta("name", "twitter:site")
    has_canonical = bool(re.search(r'<link[^>]+rel=["\']canonical["\']', html, re.I))
    has_video = bool(re.search(r"<video\b|youtube\.com/embed|player\.vimeo\.com", low))
    has_form = bool(re.search(r"<form\b", low))
    has_privacy = "privacy" in low and ("/privacy" in low or "privacy policy" in vis_low)
    has_terms = "terms" in low and ("/terms" in low or "terms of service" in vis_low)
    has_refund = any(k in vis_low for k in ("refund", "money-back", "guarantee", "cancel anytime"))
    has_https = parsed.scheme == "https"
    has_wa = any(c.get("type") == "whatsapp" for c in contact_methods)
    has_phone = any(c.get("type") == "phone" for c in contact_methods)
    emails = [c.get("value", "") for c in contact_methods if c.get("type") == "email"]
    uses_free_email = any(
        e.lower().endswith(("@gmail.com", "@yahoo.com", "@outlook.com", "@hotmail.com")) for e in emails
    )
    prices_found = sorted(set(re.findall(r"\$\d[\d,]*(?:\.\d{2})?", visible_text or "")))[:12]

    checks: List[Dict[str, str]] = []

    seo_score = 0
    if title:
        seo_score += 5
        checks.append({"category": "SEO / Preview", "status": "pass", "title": "Page Title", "detail": title[:70]})
    else:
        checks.append({"category": "SEO / Preview", "status": "fail", "title": "Missing Page Title", "detail": "Add a clear <title> tag for search & tab branding."})

    if meta_desc:
        seo_score += 5
        checks.append({"category": "SEO / Preview", "status": "pass", "title": "Meta Description", "detail": f"{len(meta_desc)} chars detected."})
    else:
        checks.append({"category": "SEO / Preview", "status": "fail", "title": "Missing Meta Description", "detail": "Hurts Google click-through rate."})

    if has_canonical:
        seo_score += 3
    if og_title and og_image:
        try:
            ow = int(og_w_raw or 0)
            oh = int(og_h_raw or 0)
        except ValueError:
            ow, oh = 0, 0
        if ow >= 1000 and oh >= 500 and ow > oh:
            seo_score += 8
            checks.append({"category": "SEO / Preview", "status": "pass", "title": "Widescreen OG Preview", "detail": f"{ow}x{oh} social card ready."})
        elif ow and oh and ow == oh:
            seo_score += 3
            checks.append({"category": "SEO / Preview", "status": "warn", "title": "Square OG Image Detected", "detail": f"og:image is {ow}x{oh}. Use 1200x630 for crisp X/LinkedIn cards."})
        else:
            seo_score += 5
            checks.append({"category": "SEO / Preview", "status": "warn", "title": "OG Image Dimensions Unset", "detail": "Declare 1200x630 og:image:width/height for reliable previews."})
    else:
        checks.append({"category": "SEO / Preview", "status": "fail", "title": "Incomplete Open Graph Tags", "detail": "Add og:title and 1200x630 og:image for rich link cards."})

    if twitter_card and twitter_site:
        seo_score += 4
        checks.append({"category": "SEO / Preview", "status": "pass", "title": "Twitter Card & Handle", "detail": f"{twitter_card} · {twitter_site}"})
    elif twitter_card:
        seo_score += 2
        checks.append({"category": "SEO / Preview", "status": "warn", "title": "Missing twitter:site Handle", "detail": "Add your @handle for attribution on X shares."})
    else:
        checks.append({"category": "SEO / Preview", "status": "warn", "title": "Missing Twitter Card Tag", "detail": "Add summary_large_image card metadata."})

    trust_score = 0
    if has_https:
        trust_score += 7
        checks.append({"category": "Trust / Legal", "status": "pass", "title": "HTTPS Secured", "detail": "Site serves over TLS/HTTPS."})
    else:
        checks.append({"category": "Trust / Legal", "status": "fail", "title": "Not Using HTTPS", "detail": "Enable SSL to avoid browser warnings."})

    if has_privacy and has_terms:
        trust_score += 8
        checks.append({"category": "Trust / Legal", "status": "pass", "title": "Privacy & Terms Present", "detail": "Both legal pages linked."})
    elif has_privacy or has_terms:
        trust_score += 4
        checks.append({"category": "Trust / Legal", "status": "warn", "title": "Partial Legal Links", "detail": "Include both Privacy Policy and Terms of Service."})
    else:
        checks.append({"category": "Trust / Legal", "status": "fail", "title": "No Legal Links Detected", "detail": "Add visible Privacy & Terms links for buyer trust."})

    if has_refund:
        trust_score += 5
        checks.append({"category": "Trust / Legal", "status": "pass", "title": "Refund / Guarantee Signal", "detail": "Clear risk-reversal wording detected."})
    else:
        checks.append({"category": "Trust / Legal", "status": "warn", "title": "No Refund/Guarantee Found", "detail": "State refund or cancellation terms clearly near pricing."})

    if emails and not uses_free_email:
        trust_score += 5
        checks.append({"category": "Trust / Legal", "status": "pass", "title": "Custom Domain Email", "detail": emails[0]})
    elif uses_free_email:
        trust_score += 2
        checks.append({"category": "Trust / Legal", "status": "warn", "title": "Free Gmail/Webmail Support Address", "detail": f"{emails[0]} — custom domain email increases B2B trust."})
    else:
        checks.append({"category": "Trust / Legal", "status": "warn", "title": "No Visible Support Email", "detail": "Show a clear support email in header or footer."})

    lead_score = 0
    if emails or has_phone:
        lead_score += 8
    if has_wa:
        lead_score += 7
        checks.append({"category": "Lead Capture", "status": "pass", "title": "1-Click WhatsApp Link", "detail": "Mobile visitors can message instantly."})
    else:
        checks.append({"category": "Lead Capture", "status": "warn", "title": "Missing 1-Click WhatsApp/SMS", "detail": "Mobile visitors have no instant chat channel."})
    if has_form:
        lead_score += 5
    if has_video:
        lead_score += 5
        checks.append({"category": "Lead Capture", "status": "pass", "title": "Embedded Video Demo", "detail": "Playable video media detected on page."})
    else:
        checks.append({"category": "Lead Capture", "status": "warn", "title": "No Embedded Demo Video", "detail": "Adding a short <video> walkthrough lifts trust & conversions."})

    conv_score = 0
    if len(ctas) >= 3:
        conv_score += 12
        checks.append({"category": "Conversion", "status": "pass", "title": "Strong CTA Coverage", "detail": f"{len(ctas)} interactive CTA buttons/links detected."})
    elif ctas:
        conv_score += 7
        checks.append({"category": "Conversion", "status": "warn", "title": "Limited CTAs", "detail": f"Only {len(ctas)} CTA detected. Clarify one primary next step."})
    else:
        checks.append({"category": "Conversion", "status": "fail", "title": "No CTAs Detected", "detail": "Add clear Book / Try / Contact actions above the fold."})

    if prices_found:
        conv_score += 7
        checks.append({"category": "Conversion", "status": "pass", "title": "Transparent Pricing", "detail": f"Visible prices: {', '.join(prices_found[:5])}"})
    else:
        conv_score += 2
        checks.append({"category": "Conversion", "status": "warn", "title": "No Visible Prices Found", "detail": "Showing starting prices reduces unqualified inquiries."})

    if len(visible_text or "") >= 1200:
        conv_score += 6

    overall = min(100, seo_score + trust_score + lead_score + conv_score)
    top_issue = next((c for c in checks if c["status"] == "fail"), None) or next(
        (c for c in checks if c["status"] == "warn"), None
    )
    site_label = business_name or parsed.hostname or final_url
    issue_line = (
        f"One quick win I spotted: {top_issue['title']} — {top_issue['detail']}"
        if top_issue
        else "All major baseline conversion, SEO, and trust signals look healthy."
    )
    draft_email = (
        f"Hi {site_label} team,\n\n"
        f"I ran a quick read-only audit on {parsed.hostname or final_url} ({platform}) — scored {overall}/100 across SEO, Trust, Lead Capture, and Conversion.\n"
        f"{issue_line}\n\n"
        f"Happy to share the full checklist for free if useful!"
    )

    return {
        "overall_score": overall,
        "pillars": {
            "seo_preview": seo_score,
            "trust_legal": trust_score,
            "lead_capture": lead_score,
            "conversion_clarity": conv_score,
        },
        "checks": checks[:14],
        "prices_found": prices_found,
        "draft_outreach_email": draft_email,
    }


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
                    headers={"User-Agent": "RevPilot-WebsiteAnalyzer/1.0"},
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
        is_ecommerce = _extract_fallback_contacts_and_ctas(html, parser)
        platform = _detect_platform(html, final_url)

        title = " ".join("".join(parser.title_parts).split()).strip() or None
        meta_desc = parser.meta_description or parser.og_description
        result["final_url"] = final_url
        result["status_code"] = status_code
        result["title"] = title
        result["description"] = meta_desc
        result["business_name"] = parser.site_name or title
        result["platform"] = platform
        result["contact_methods"] = parser.contact_methods
        result["navigation"] = parser.navigation
        result["ctas"] = parser.ctas
        result["raw_text_length"] = parser.visible_text_length
        result["page_count"] = max(1, len(parser.internal_links) or 1)
        result["ai_powered"] = False

        has_whatsapp = any(c["type"] == "whatsapp" for c in parser.contact_methods)
        if not parser.ctas:
            result["bottlenecks"].append("No clear call-to-action buttons or links detected")
            result["opportunities"].append("Add high-intent CTA buttons (Book Demo / Buy Now / Contact)")
        if not parser.contact_methods:
            result["bottlenecks"].append("No direct email, phone, or WhatsApp links detected on homepage")
            result["opportunities"].append("Add a visible direct email, phone, or 1-click WhatsApp link")
        elif not has_whatsapp:
            result["opportunities"].append("Add a 1-click WhatsApp chat link to capture mobile leads faster")
        if is_ecommerce:
            if platform == "WED2C":
                result["opportunities"].append(
                    "WED2C note: custom cart-recovery plugins aren't natively supported — use external WhatsApp bio links, product-specific SEO titles, and manual DM/email follow-up instead"
                )
            else:
                result["opportunities"].append(
                    f"Add product-level FAQ, review proof, and order follow-up flow tailored for {platform}"
                )
        if not meta_desc:
            result["bottlenecks"].append("Meta description is missing or empty (hurts Google SEO & click rate)")
            result["opportunities"].append("Write a product-specific meta description targeting buyer search terms")

        if parser.jsonld_items:
            result["structured_data"] = {"json_ld": parser.jsonld_items}
            for item in parser.jsonld_items:
                item_type = str(item.get("@type", "")).lower()
                if item_type == "product" and item.get("name"):
                    result["products"].append(str(item["name"]))
                elif item_type == "service" and item.get("name"):
                    result["services"].append(str(item["name"]))
                elif item_type == "faqpage" and isinstance(item.get("mainEntity"), list):
                    for q in item["mainEntity"]:
                        if isinstance(q, dict) and q.get("name"):
                            answer = q.get("acceptedAnswer") or {}
                            result["faqs"].append(
                                {
                                    "question": str(q.get("name")),
                                    "answer": str(answer.get("text") if isinstance(answer, dict) else ""),
                                }
                            )
                elif item.get("address"):
                    result["locations"].append(str(item["address"]))

        # Extract real product names even on JS/dropshipping stores (WED2C, Shopify, Next.js)
        embedded_products = _extract_embedded_products(
            html=html,
            visible_chunks=parser.visible_text_chunks,
            image_alts=parser.image_alts,
            business_name=result["business_name"],
            limit=12,
        )
        if embedded_products:
            merged_base = list(dict.fromkeys([*result["products"], *embedded_products]))
            result["products"] = merged_base[:12]

        # Make fallback insights mention real discovered products & platform limits
        if result["products"] and is_ecommerce:
            sample_titles = ", ".join(f"'{p}'" for p in result["products"][:2])
            if platform == "WED2C":
                result["bottlenecks"].append(
                    f"Long supplier-style product titles detected (e.g. {sample_titles}), which can reduce buyer trust & mobile click rate"
                )
                result["opportunities"].append(
                    f"Shorten & rewrite top titles like '{result['products'][0]}' for Google search + pair them with 1-click WhatsApp/Instagram DM buying guides"
                )
            else:
                result["opportunities"].append(
                    f"Create short benefit-led headlines, FAQs, and review cards for top products like {sample_titles}"
                )
        elif result["products"] and not meta_desc:
            result["opportunities"].append(
                f"Include your real offerings (e.g. '{result['products'][0]}') inside your meta description to rank higher on Google"
            )

        # Enrich with real live AI analysis grounded in actual headings, image alts, products & visible text
        visible_blob = " ".join(parser.visible_text_chunks)
        result["deep_audit"] = _build_deep_audit(
            final_url=final_url,
            html=html,
            platform=platform,
            title=title,
            meta_desc=meta_desc,
            ctas=parser.ctas,
            contact_methods=parser.contact_methods,
            visible_text=visible_blob,
            business_name=result["business_name"],
        )
        ai_insights = await _enrich_with_ai(
            business_name=str(result["business_name"] or final_url),
            url=final_url,
            platform=platform,
            meta_desc=meta_desc,
            headings=parser.headings,
            image_alts=list(dict.fromkeys([*result["products"], *parser.image_alts]))[:20],
            ctas=parser.ctas,
            contact_methods=parser.contact_methods,
            visible_text=visible_blob,
        )
        if ai_insights:
            result["ai_powered"] = True
            if ai_insights.get("products"):
                merged_products = list(dict.fromkeys([*ai_insights["products"], *result["products"]]))
                result["products"] = merged_products[:10]
            if ai_insights.get("services"):
                merged_services = list(dict.fromkeys([*result["services"], *ai_insights["services"]]))
                result["services"] = merged_services[:8]
            if ai_insights.get("bottlenecks"):
                result["bottlenecks"] = ai_insights["bottlenecks"]
            if ai_insights.get("opportunities"):
                result["opportunities"] = ai_insights["opportunities"]

        return result
