from datetime import datetime, timezone
from decimal import Decimal
from typing import Any, Dict, List, Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory
from app.models import (
    Analytics,
    Appointment,
    Customer,
    Deal,
    Lead,
    Task,
    Workflow,
)


def _naive_utc(dt: datetime) -> datetime:
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt


class AnalyticsService:
    @staticmethod
    async def record_metric(
        org_id: str,
        metric: str,
        value: float,
        period_start: datetime,
        period_end: datetime,
        db: Optional[AsyncSession] = None,
    ) -> Dict[str, Any]:
        start_naive = _naive_utc(period_start)
        end_naive = _naive_utc(period_end)

        async def _write(session: AsyncSession) -> Analytics:
            record = Analytics(
                org_id=org_id,
                metric=metric,
                value=Decimal(str(value)),
                period_start=start_naive,
                period_end=end_naive,
            )
            session.add(record)
            await session.flush()
            return record

        if db is not None:
            record = await _write(db)
            await db.refresh(record)
        else:
            async with async_session_factory() as session:
                record = await _write(session)
                await session.commit()
                await session.refresh(record)

        return {
            "id": record.id,
            "org_id": record.org_id,
            "metric": record.metric,
            "value": float(record.value),
            "period_start": record.period_start.isoformat(),
            "period_end": record.period_end.isoformat(),
        }

    @staticmethod
    async def get_dashboard_stats(
        org_id: str,
        db: Optional[AsyncSession] = None,
    ) -> Dict[str, Any]:
        now = datetime.now(timezone.utc).replace(tzinfo=None)

        async def _query(session: AsyncSession) -> Dict[str, Any]:
            total_leads = (
                await session.execute(
                    select(func.count()).select_from(Lead).where(Lead.org_id == org_id)
                )
            ).scalar_one()

            total_customers = (
                await session.execute(
                    select(func.count())
                    .select_from(Customer)
                    .where(Customer.org_id == org_id)
                )
            ).scalar_one()

            total_deals = (
                await session.execute(
                    select(func.count()).select_from(Deal).where(Deal.org_id == org_id)
                )
            ).scalar_one()

            revenue_result = (
                await session.execute(
                    select(func.coalesce(func.sum(Deal.value), 0)).where(
                        Deal.org_id == org_id,
                        Deal.stage.in_(["closed_won", "won"]),
                    )
                )
            ).scalar_one()
            total_revenue = float(revenue_result or 0)

            conversion_rate = (
                round((total_customers / total_leads) * 100.0, 2)
                if total_leads > 0
                else 0.0
            )

            active_workflows = (
                await session.execute(
                    select(func.count())
                    .select_from(Workflow)
                    .where(
                        Workflow.org_id == org_id,
                        Workflow.is_active.is_(True),
                    )
                )
            ).scalar_one()

            pending_tasks = (
                await session.execute(
                    select(func.count())
                    .select_from(Task)
                    .where(
                        Task.org_id == org_id,
                        Task.status == "pending",
                    )
                )
            ).scalar_one()

            upcoming_appointments = (
                await session.execute(
                    select(func.count())
                    .select_from(Appointment)
                    .where(
                        Appointment.org_id == org_id,
                        Appointment.start_time >= now,
                        Appointment.status == "scheduled",
                    )
                )
            ).scalar_one()

            return {
                "total_leads": int(total_leads),
                "total_customers": int(total_customers),
                "total_deals": int(total_deals),
                "total_revenue": total_revenue,
                "conversion_rate": conversion_rate,
                "active_workflows": int(active_workflows),
                "pending_tasks": int(pending_tasks),
                "upcoming_appointments": int(upcoming_appointments),
            }

        if db is not None:
            return await _query(db)

        async with async_session_factory() as session:
            return await _query(session)

    @staticmethod
    async def get_latest_metric(
        org_id: str,
        metric: str,
        db: Optional[AsyncSession] = None,
    ) -> Optional[Dict[str, Any]]:
        async def _query(session: AsyncSession) -> Optional[Dict[str, Any]]:
            result = await session.execute(
                select(Analytics)
                .where(
                    Analytics.org_id == org_id,
                    Analytics.metric == metric,
                )
                .order_by(Analytics.period_end.desc(), Analytics.created_at.desc())
                .limit(1)
            )
            row = result.scalar_one_or_none()
            if row is None:
                return None
            return {
                "id": row.id,
                "org_id": row.org_id,
                "metric": row.metric,
                "value": float(row.value),
                "period_start": row.period_start.isoformat(),
                "period_end": row.period_end.isoformat(),
                "created_at": row.created_at.isoformat() if row.created_at else None,
            }

        if db is not None:
            return await _query(db)

        async with async_session_factory() as session:
            return await _query(session)

    @staticmethod
    async def generate_org_snapshot(
        org_id: str,
        period_start: Optional[datetime] = None,
        period_end: Optional[datetime] = None,
        db: Optional[AsyncSession] = None,
    ) -> Dict[str, Any]:
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        start = _naive_utc(period_start) if period_start else now
        end = _naive_utc(period_end) if period_end else now

        async def _run(session: AsyncSession) -> Dict[str, Any]:
            stats = await AnalyticsService.get_dashboard_stats(org_id=org_id, db=session)
            recorded: List[Dict[str, Any]] = []
            for metric_name, metric_value in stats.items():
                entry = await AnalyticsService.record_metric(
                    org_id=org_id,
                    metric=metric_name,
                    value=float(metric_value),
                    period_start=start,
                    period_end=end,
                    db=session,
                )
                recorded.append(entry)
            return {
                "org_id": org_id,
                "stats": stats,
                "metrics_recorded": len(recorded),
                "period_start": start.isoformat(),
                "period_end": end.isoformat(),
            }

        if db is not None:
            return await _run(db)

        async with async_session_factory() as session:
            snapshot = await _run(session)
            await session.commit()
            return snapshot
