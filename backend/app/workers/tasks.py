import asyncio
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from sqlalchemy import delete, select, text

from app.workers.celery_app import celery_app


def _score_lead(lead) -> int:
    score = 0
    if getattr(lead, "email", None):
        score += 20
    if getattr(lead, "phone", None):
        score += 20
    if getattr(lead, "company", None):
        score += 25
    if getattr(lead, "source", None):
        score += 15
    if getattr(lead, "notes", None):
        score += 10
    if getattr(lead, "status", None) in {"qualified", "contacted"}:
        score += 10
    return min(score, 100)


async def _process_lead_async(lead_id: str, org_id: Optional[str] = None) -> Dict[str, Any]:
    from app.database import async_session_factory
    from app.models import Lead
    from app.services.workflow_execution_service import WorkflowExecutionService

    if not isinstance(lead_id, str) or not lead_id.strip():
        return {"success": False, "lead_id": lead_id, "status": "invalid_parameters"}

    async with async_session_factory() as db:
        query = select(Lead).where(Lead.id == lead_id.strip())
        if org_id:
            query = query.where(Lead.org_id == org_id.strip())
        result = await db.execute(query)
        lead = result.scalar_one_or_none()

        if lead is None:
            return {"success": False, "lead_id": lead_id.strip(), "status": "not_found"}

        new_score = _score_lead(lead)
        lead.score = new_score
        lead_org_id = lead.org_id
        lead_record_id = lead.id
        await db.commit()

    matched = await WorkflowExecutionService.find_matching_workflows(
        trigger_type="lead_created",
        context={"org_id": lead_org_id},
    )
    triggered = []
    for wf in matched.get("workflows", []):
        wf_result = await WorkflowExecutionService.execute(
            workflow_id=wf["id"],
            context={"org_id": lead_org_id},
        )
        triggered.append({"workflow_id": wf["id"], "success": wf_result.get("success", False)})

    return {
        "success": True,
        "lead_id": lead_record_id,
        "org_id": lead_org_id,
        "score": new_score,
        "workflows_triggered": len(triggered),
        "workflow_results": triggered,
        "status": "processed",
    }


async def _process_appointment_async(appointment_id: str, org_id: Optional[str] = None) -> Dict[str, Any]:
    from app.database import async_session_factory
    from app.models import Appointment
    from app.services.workflow_execution_service import WorkflowExecutionService

    if not isinstance(appointment_id, str) or not appointment_id.strip():
        return {"success": False, "appointment_id": appointment_id, "status": "invalid_parameters"}

    async with async_session_factory() as db:
        query = select(Appointment).where(Appointment.id == appointment_id.strip())
        if org_id:
            query = query.where(Appointment.org_id == org_id.strip())
        result = await db.execute(query)
        appointment = result.scalar_one_or_none()

        if appointment is None:
            return {"success": False, "appointment_id": appointment_id.strip(), "status": "not_found"}

        appt_org_id = appointment.org_id
        appt_id = appointment.id
        appt_status = appointment.status

    matched = await WorkflowExecutionService.find_matching_workflows(
        trigger_type="appointment_created",
        context={"org_id": appt_org_id},
    )
    triggered = []
    for wf in matched.get("workflows", []):
        wf_result = await WorkflowExecutionService.execute(
            workflow_id=wf["id"],
            context={"org_id": appt_org_id},
        )
        triggered.append({"workflow_id": wf["id"], "success": wf_result.get("success", False)})

    return {
        "success": True,
        "appointment_id": appt_id,
        "org_id": appt_org_id,
        "appointment_status": appt_status,
        "workflows_triggered": len(triggered),
        "workflow_results": triggered,
        "status": "processed",
    }


async def _run_agent_async(agent_id: str, task: Dict[str, Any]) -> Dict[str, Any]:
    from app.agents.registry import registry

    if not isinstance(agent_id, str) or not agent_id.strip():
        return {"success": False, "agent_id": agent_id, "status": "invalid_parameters"}

    if not isinstance(task, dict):
        return {"success": False, "agent_id": agent_id, "status": "invalid_task"}

    context = task.get("context") or {}
    if not isinstance(context, dict) or not context.get("org_id"):
        return {
            "success": False,
            "agent_id": agent_id,
            "status": "invalid_execution_context",
            "error": "task.context.org_id is required",
        }

    agent = registry.get(agent_id.strip())
    if agent is None:
        return {"success": False, "agent_id": agent_id.strip(), "status": "agent_not_found"}

    return await agent.execute(task)


async def _cleanup_old_data_async(retention_days: int = 30) -> Dict[str, Any]:
    from app.database import async_session_factory
    from app.models import AuthSession, PayPalWebhookEvent, WhatsAppWebhookEvent

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    cutoff = now - timedelta(days=max(1, int(retention_days)))

    async with async_session_factory() as db:
        expired_sessions = await db.execute(
            delete(AuthSession).where(
                (AuthSession.expires_at < now)
                | ((AuthSession.revoked_at.is_not(None)) & (AuthSession.revoked_at < cutoff))
            )
        )
        old_paypal = await db.execute(
            delete(PayPalWebhookEvent).where(
                PayPalWebhookEvent.status == "processed",
                PayPalWebhookEvent.processed_at.is_not(None),
                PayPalWebhookEvent.processed_at < cutoff,
            )
        )
        old_whatsapp = await db.execute(
            delete(WhatsAppWebhookEvent).where(
                WhatsAppWebhookEvent.status == "processed",
                WhatsAppWebhookEvent.processed_at.is_not(None),
                WhatsAppWebhookEvent.processed_at < cutoff,
            )
        )
        await db.commit()

    return {
        "success": True,
        "status": "cleaned",
        "retention_days": max(1, int(retention_days)),
        "deleted": {
            "auth_sessions": int(expired_sessions.rowcount or 0),
            "paypal_webhook_events": int(old_paypal.rowcount or 0),
            "whatsapp_webhook_events": int(old_whatsapp.rowcount or 0),
        },
    }


async def _health_check_async() -> Dict[str, Any]:
    import redis.asyncio as aioredis

    from app.ai.gateway import ai_gateway
    from app.config import settings
    from app.database import async_session_factory

    checks: Dict[str, Any] = {}
    healthy = True

    try:
        async with async_session_factory() as db:
            await db.execute(text("SELECT 1"))
        checks["database"] = "healthy"
    except Exception as exc:
        checks["database"] = f"unhealthy: {exc}"
        healthy = False

    try:
        client = aioredis.from_url(settings.REDIS_URL, socket_connect_timeout=3, socket_timeout=3)
        try:
            await client.ping()
        finally:
            await client.aclose()
        checks["redis"] = "healthy"
    except Exception as exc:
        checks["redis"] = f"unhealthy: {exc}"
        healthy = False

    try:
        ai_status = await ai_gateway.health_check()
        checks["ai_gateway"] = ai_status
        if ai_status.get("status") != "healthy":
            healthy = False
    except Exception as exc:
        checks["ai_gateway"] = {"status": "unhealthy", "error": str(exc)}
        healthy = False

    return {
        "status": "healthy" if healthy else "degraded",
        "checks": checks,
    }


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def send_email_task(self, to: str, subject: str, body: str):
    from app.services.notification_service import NotificationService

    return asyncio.run(NotificationService.send_email(to, subject, body))


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def send_whatsapp_task(self, to: str, message: str):
    from app.integrations.whatsapp import WhatsAppIntegration

    result = asyncio.run(
        WhatsAppIntegration().send_message(
            to=to,
            message=message,
        )
    )

    return {
        "success": result.success,
        "data": result.data,
        "error": result.error,
    }


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def process_lead_task(self, lead_id: str, org_id: Optional[str] = None):
    return asyncio.run(_process_lead_async(lead_id=lead_id, org_id=org_id))


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def process_appointment_task(self, appointment_id: str, org_id: Optional[str] = None):
    return asyncio.run(_process_appointment_async(appointment_id=appointment_id, org_id=org_id))


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def run_agent_task(self, agent_id: str, task: dict):
    return asyncio.run(_run_agent_async(agent_id=agent_id, task=task))


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def process_workflow_task(self, workflow_id: str, org_id: str):
    from app.services.workflow_execution_service import WorkflowExecutionService

    if not isinstance(workflow_id, str) or not workflow_id.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "workflow_id": workflow_id,
        }

    if not isinstance(org_id, str) or not org_id.strip():
        return {
            "success": False,
            "status": "invalid_execution_context",
            "workflow_id": workflow_id,
        }

    return asyncio.run(
        WorkflowExecutionService.execute(
            workflow_id=workflow_id.strip(),
            context={"org_id": org_id.strip()},
        )
    )


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def generate_analytics_task(self, org_id: str):
    from app.services.analytics_service import AnalyticsService

    if not isinstance(org_id, str) or not org_id.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "org_id": org_id,
        }

    snapshot = asyncio.run(AnalyticsService.generate_org_snapshot(org_id=org_id.strip()))
    return {
        "success": True,
        "status": "generated",
        **snapshot,
    }


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def cleanup_old_data_task(self, retention_days: int = 30):
    return asyncio.run(_cleanup_old_data_async(retention_days=retention_days))


@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def health_check_task(self):
    return asyncio.run(_health_check_async())
