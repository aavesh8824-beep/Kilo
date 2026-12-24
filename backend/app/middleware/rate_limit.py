import logging

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
import redis.asyncio as redis
from app.config import settings

logger = logging.getLogger(__name__)

_client = redis.from_url(
    settings.REDIS_URL,
    decode_responses=True,
    socket_connect_timeout=1,
    socket_timeout=1,
)


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.method == "OPTIONS":
            return await call_next(request)

        client_host = request.client.host if request.client else "unknown"
        key = f"rate:{client_host}:{request.url.path}"
        try:
            current = await _client.incr(key)
            if current == 1:
                await _client.expire(key, settings.RATE_LIMIT_WINDOW)
        except Exception as exc:
            if settings.APP_ENV.strip().lower() in {"production", "prod"}:
                logger.error("Rate limiter Redis unavailable in production: %s", exc)
                return JSONResponse(
                    status_code=503,
                    content={"detail": "Rate limiting service unavailable"},
                )
            return await call_next(request)

        if current > settings.RATE_LIMIT_MAX_REQUESTS:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests"},
                headers={"Retry-After": str(settings.RATE_LIMIT_WINDOW)},
            )
        return await call_next(request)
