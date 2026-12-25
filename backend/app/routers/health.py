import redis.asyncio as aioredis
from fastapi import APIRouter
from sqlalchemy import text

from app.ai.gateway import ai_gateway
from app.config import settings
from app.database import async_session_factory
from app.integrations.gateway import gateway as integration_gateway
from app.schemas.common import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(status="healthy")


@router.get("/health/detailed")
async def health_detailed():
    overall_healthy = True

    try:
        async with async_session_factory() as db:
            await db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "unavailable"
        overall_healthy = False

    try:
        client = aioredis.from_url(
            settings.REDIS_URL,
            socket_connect_timeout=3,
            socket_timeout=3,
        )
        try:
            await client.ping()
        finally:
            await client.aclose()
        redis_status = "connected"
    except Exception:
        redis_status = "unavailable"
        overall_healthy = False

    try:
        ai_health = await ai_gateway.health_check()
        if ai_health.get("status") != "healthy":
            overall_healthy = False
    except Exception as exc:
        ai_health = {"status": "unavailable", "error": str(exc)}
        overall_healthy = False

    integrations: dict = {}
    for name, integration in integration_gateway._integrations.items():
        if not integration.is_configured():
            integrations[name] = {"configured": False, "status": "not_configured"}
        else:
            integrations[name] = {"configured": True, "status": "configured"}

    return {
        "status": "healthy" if overall_healthy else "degraded",
        "database": db_status,
        "redis": redis_status,
        "ai_gateway": ai_health,
        "integrations": integrations,
    }
