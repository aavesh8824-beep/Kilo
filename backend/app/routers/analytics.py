from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.user import User
from app.schemas.analytics import DashboardStats
from app.services.analytics_service import AnalyticsService

router = APIRouter()


@router.get("/dashboard", response_model=DashboardStats)
async def dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    stats = await AnalyticsService.get_dashboard_stats(
        org_id=current_user.org_id,
        db=db,
    )
    return DashboardStats(**stats)


@router.get("/metrics/{metric}")
async def get_metric(
    metric: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    latest = await AnalyticsService.get_latest_metric(
        org_id=current_user.org_id,
        metric=metric,
        db=db,
    )
    if latest is not None:
        return latest

    stats = await AnalyticsService.get_dashboard_stats(
        org_id=current_user.org_id,
        db=db,
    )
    if metric in stats:
        return {
            "org_id": current_user.org_id,
            "metric": metric,
            "value": float(stats[metric]),
            "source": "live",
        }

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Metric '{metric}' not found",
    )
