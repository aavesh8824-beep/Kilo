import time
from collections import defaultdict, deque

from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.auth.dependencies import get_current_active_user
from app.models.user import User
from app.schemas.website import WebsiteAnalysisRequest, WebsiteAnalysisResponse
from app.services.website_analyzer import WebsiteAnalyzer

router = APIRouter()

_PUBLIC_SCAN_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_PUBLIC_SCAN_LIMIT = 5
_PUBLIC_SCAN_WINDOW_SEC = 3600.0


def _check_public_scan_rate_limit(client_key: str) -> None:
    now = time.monotonic()
    if len(_PUBLIC_SCAN_BUCKETS) > 1000:
        stale = [
            k
            for k, v in _PUBLIC_SCAN_BUCKETS.items()
            if not v or now - v[-1] > _PUBLIC_SCAN_WINDOW_SEC
        ]
        for k in stale:
            _PUBLIC_SCAN_BUCKETS.pop(k, None)
    bucket = _PUBLIC_SCAN_BUCKETS[client_key]
    while bucket and now - bucket[0] > _PUBLIC_SCAN_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= _PUBLIC_SCAN_LIMIT:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Free guest scan limit reached (5/hour). Sign in free for unlimited scans.",
        )
    bucket.append(now)


@router.post("/analyze", response_model=WebsiteAnalysisResponse)
async def analyze_website(
    request: WebsiteAnalysisRequest,
    current_user: User = Depends(get_current_active_user),
):
    analyzer = WebsiteAnalyzer()
    try:
        data = await analyzer.analyze(request.url)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    data["teaser"] = False
    data["total_products_found"] = len(data.get("products") or [])
    return data


@router.post("/analyze-public", response_model=WebsiteAnalysisResponse)
async def analyze_website_public(
    payload: WebsiteAnalysisRequest,
    request: Request,
):
    """Zero-login teaser scan so first-time visitors see real platform/product insights immediately."""
    forwarded = (request.headers.get("x-forwarded-for") or "").split(",")[0].strip()
    client_ip = forwarded or (request.client.host if request.client else "unknown")
    _check_public_scan_rate_limit(client_ip)

    analyzer = WebsiteAnalyzer()
    try:
        data = await analyzer.analyze(payload.url)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    all_products = list(data.get("products") or [])
    all_services = list(data.get("services") or [])
    all_bottlenecks = list(data.get("bottlenecks") or [])
    all_opportunities = list(data.get("opportunities") or [])

    return {
        **data,
        "teaser": True,
        "total_products_found": len(all_products),
        "products": all_products[:4],
        "services": all_services[:4],
        "bottlenecks": all_bottlenecks[:3],
        "opportunities": all_opportunities[:2],
    }
