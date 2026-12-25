from __future__ import annotations

from datetime import datetime
from typing import Any, Awaitable, Callable, Dict, Optional, Set

from sqlalchemy import select

from app.agents.contracts import AGENT_CONTRACTS
from app.database import async_session_factory
from app.integrations.email import EmailIntegration
from app.integrations.voice import VoiceIntegration
from app.integrations.whatsapp import WhatsAppIntegration
from app.models import (
    Appointment,
    Campaign,
    Contact,
    Customer,
    Deal,
    Lead,
    Task,
    User,
    Workflow,
)
from app.services.audit_service import AuditService
from sqlalchemy import func


ToolHandler = Callable[[Dict[str, Any]], Awaitable[Dict[str, Any]]]


class ToolRegistry:
    def __init__(self) -> None:
        self._tools: Dict[str, ToolHandler] = {}

    def register(self, name: str, handler: ToolHandler) -> None:
        if not name:
            raise ValueError("Tool name is required")
        self._tools[name] = handler

    def has_tool(self, name: str) -> bool:
        return name in self._tools

    def allowed_tools_for_agent(self, agent_id: str) -> Set[str]:
        contract = AGENT_CONTRACTS.get(agent_id)
        if contract is None:
            return set()
        return set(contract.allowed_tools)

    def can_execute(
        self,
        agent_id: str,
        tool: str,
        permissions: list[str],
    ) -> bool:
        contract = AGENT_CONTRACTS.get(agent_id)

        if contract is None:
            return False

        if tool not in contract.allowed_tools:
            return False

        permission_set = set(permissions)

        if "read_all" in permission_set:
            return True

        return all(
            permission in permission_set
            for permission in contract.required_permissions
        )

    async def execute(
        self,
        agent_id: str,
        tool: str,
        params: Dict[str, Any],
        permissions: list[str],
        context: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        if not self.can_execute(agent_id, tool, permissions):
            return {
                "success": False,
                "status": "permission_denied",
                "tool": tool,
                "error": "Tool is not allowed for this agent or required permissions are missing",
            }

        if context is None:
            return {
                "success": False,
                "status": "execution_context_required",
                "tool": tool,
                "error": "Trusted execution context is required",
            }

        if not context.get("org_id"):
            return {
                "success": False,
                "status": "invalid_execution_context",
                "tool": tool,
                "error": "Execution context must contain org_id",
            }

        handler = self._tools.get(tool)

        if handler is None:
            return {
                "success": False,
                "status": "tool_not_registered",
                "tool": tool,
                "error": "Tool is allowed by the agent contract but has no registered executor",
            }

        try:
            result = await handler(
                {
                    **params,
                    "_execution_context": context,
                }
            )

            if not isinstance(result, dict):
                return {
                    "success": False,
                    "status": "invalid_tool_result",
                    "tool": tool,
                    "error": "Tool executor must return a dictionary",
                }

            return result

        except Exception:
            return {
                "success": False,
                "status": "tool_execution_failed",
                "tool": tool,
                "error": "Tool executor failed",
            }


async def _crm_lead_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    """
    Read-only CRM lead tool.

    Security boundary:
    - org_id comes only from the trusted execution context.
    - The model cannot select the tenant.
    - No write operation is exposed.
    """

    context = params.get("_execution_context")

    if not isinstance(context, dict):
        return {
            "success": False,
            "status": "invalid_execution_context",
            "error": "Trusted execution context is required",
        }

    org_id = context.get("org_id")

    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "error": "Execution context must contain a valid org_id",
        }

    action = params.get("action", "list_leads")

    if action not in {"list_leads", "get_lead"}:
        return {
            "success": False,
            "status": "invalid_tool_action",
            "error": "CRM tool supports only list_leads and get_lead",
        }

    async with async_session_factory() as db:
        if action == "get_lead":
            lead_id = params.get("lead_id")

            if not isinstance(lead_id, str) or not lead_id:
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "error": "lead_id is required for get_lead",
                }

            result = await db.execute(
                select(Lead).where(
                    Lead.id == lead_id,
                    Lead.org_id == org_id,
                )
            )

            lead = result.scalar_one_or_none()

            if lead is None:
                return {
                    "success": False,
                    "status": "not_found",
                    "error": "Lead not found",
                }

            return {
                "success": True,
                "status": "executed",
                "tool": "crm",
                "action": "get_lead",
                "lead": {
                    "id": lead.id,
                    "first_name": lead.first_name,
                    "last_name": lead.last_name,
                    "email": lead.email,
                    "phone": lead.phone,
                    "company": lead.company,
                    "source": lead.source,
                    "status": lead.status,
                    "score": lead.score,
                    "notes": lead.notes,
                    "created_at": lead.created_at.isoformat(),
                    "updated_at": lead.updated_at.isoformat(),
                },
            }

        raw_limit = params.get("limit", 20)

        try:
            limit = int(raw_limit)
        except (TypeError, ValueError):
            limit = 20

        limit = max(1, min(limit, 50))

        result = await db.execute(
            select(Lead)
            .where(Lead.org_id == org_id)
            .order_by(Lead.created_at.desc())
            .limit(limit)
        )

        leads = result.scalars().all()

        return {
            "success": True,
            "status": "executed",
            "tool": "crm",
            "action": "list_leads",
            "count": len(leads),
            "leads": [
                {
                    "id": lead.id,
                    "first_name": lead.first_name,
                    "last_name": lead.last_name,
                    "email": lead.email,
                    "phone": lead.phone,
                    "company": lead.company,
                    "source": lead.source,
                    "status": lead.status,
                    "score": lead.score,
                    "notes": lead.notes,
                    "created_at": lead.created_at.isoformat(),
                    "updated_at": lead.updated_at.isoformat(),
                }
                for lead in leads
            ],
        }


async def _calendar_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    """
    Production GrowthAI calendar tool backed by the tenant-safe
    appointments table.

    Security boundary:
    - org_id and user_id come only from trusted runtime context.
    - The model cannot choose another tenant or organizer.
    - attendee and lead references are verified inside the same tenant.
    - Permission enforcement remains in ToolRegistry.
    """
    context = params.get("_execution_context")

    if not isinstance(context, dict):
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "calendar",
            "error": "Trusted execution context is required",
        }

    org_id = context.get("org_id")
    user_id = context.get("user_id")

    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "calendar",
            "error": "Execution context must contain a valid org_id",
        }

    if not isinstance(user_id, str) or not user_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "calendar",
            "error": "Execution context must contain a valid user_id",
        }

    action = params.get("action", "list_appointments")

    if action not in {"create_appointment", "list_appointments"}:
        return {
            "success": False,
            "status": "invalid_tool_action",
            "tool": "calendar",
            "error": "Calendar tool supports only create_appointment and list_appointments",
        }

    async with async_session_factory() as db:
        if action == "create_appointment":
            title = params.get("title")
            start_time = params.get("start_time")
            end_time = params.get("end_time")
            description = params.get("description")
            location = params.get("location")
            attendee_id = params.get("attendee_id")
            lead_id = params.get("lead_id")
            appointment_status = params.get("status", "scheduled")

            if not isinstance(title, str) or not title.strip():
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "tool": "calendar",
                    "error": "title is required",
                }

            if not isinstance(start_time, str) or not start_time.strip():
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "tool": "calendar",
                    "error": "start_time is required",
                }

            if not isinstance(end_time, str) or not end_time.strip():
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "tool": "calendar",
                    "error": "end_time is required",
                }

            try:
                parsed_start = datetime.fromisoformat(start_time)
                parsed_end = datetime.fromisoformat(end_time)
            except ValueError:
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "tool": "calendar",
                    "error": "start_time and end_time must be valid ISO-8601 datetimes",
                }

            if parsed_end <= parsed_start:
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "tool": "calendar",
                    "error": "end_time must be after start_time",
                }

            organizer_result = await db.execute(
                select(User).where(
                    User.id == user_id,
                    User.org_id == org_id,
                    User.is_active.is_(True),
                )
            )

            if organizer_result.scalar_one_or_none() is None:
                return {
                    "success": False,
                    "status": "not_found",
                    "tool": "calendar",
                    "error": "Organizer user not found",
                }

            if attendee_id is not None:
                if not isinstance(attendee_id, str) or not attendee_id:
                    return {
                        "success": False,
                        "status": "invalid_parameters",
                        "tool": "calendar",
                        "error": "attendee_id must be a valid contact id",
                    }

                contact_result = await db.execute(
                    select(Contact).where(
                        Contact.id == attendee_id,
                        Contact.org_id == org_id,
                    )
                )

                if contact_result.scalar_one_or_none() is None:
                    return {
                        "success": False,
                        "status": "not_found",
                        "tool": "calendar",
                        "error": "Attendee contact not found",
                    }

            if lead_id is not None:
                if not isinstance(lead_id, str) or not lead_id:
                    return {
                        "success": False,
                        "status": "invalid_parameters",
                        "tool": "calendar",
                        "error": "lead_id must be a valid lead id",
                    }

                lead_result = await db.execute(
                    select(Lead).where(
                        Lead.id == lead_id,
                        Lead.org_id == org_id,
                    )
                )

                if lead_result.scalar_one_or_none() is None:
                    return {
                        "success": False,
                        "status": "not_found",
                        "tool": "calendar",
                        "error": "Lead not found",
                    }

            appointment = Appointment(
                org_id=org_id,
                title=title.strip(),
                description=description if isinstance(description, str) else None,
                start_time=parsed_start,
                end_time=parsed_end,
                location=location if isinstance(location, str) else None,
                organizer_id=user_id,
                attendee_id=attendee_id,
                lead_id=lead_id,
                status=appointment_status if isinstance(appointment_status, str) else "scheduled",
            )

            db.add(appointment)
            await db.flush()

            await AuditService.record(
                db=db,
                org_id=org_id,
                user_id=user_id,
                action="CREATE",
                entity_type="appointment",
                entity_id=appointment.id,
                changes={
                    "title": appointment.title,
                    "start_time": parsed_start.isoformat(),
                    "end_time": parsed_end.isoformat(),
                    "attendee_id": attendee_id,
                    "lead_id": lead_id,
                },
            )

            await db.commit()
            await db.refresh(appointment)

            return {
                "success": True,
                "status": "executed",
                "tool": "calendar",
                "action": "create_appointment",
                "appointment": {
                    "id": appointment.id,
                    "org_id": appointment.org_id,
                    "title": appointment.title,
                    "description": appointment.description,
                    "start_time": appointment.start_time.isoformat(),
                    "end_time": appointment.end_time.isoformat(),
                    "location": appointment.location,
                    "organizer_id": appointment.organizer_id,
                    "attendee_id": appointment.attendee_id,
                    "lead_id": appointment.lead_id,
                    "status": appointment.status,
                },
            }

        raw_limit = params.get("limit", 20)

        try:
            limit = int(raw_limit)
        except (TypeError, ValueError):
            limit = 20

        limit = max(1, min(limit, 50))

        result = await db.execute(
            select(Appointment)
            .where(Appointment.org_id == org_id)
            .order_by(Appointment.start_time.asc())
            .limit(limit)
        )

        appointments = result.scalars().all()

        return {
            "success": True,
            "status": "executed",
            "tool": "calendar",
            "action": "list_appointments",
            "count": len(appointments),
            "appointments": [
                {
                    "id": appointment.id,
                    "title": appointment.title,
                    "description": appointment.description,
                    "start_time": appointment.start_time.isoformat(),
                    "end_time": appointment.end_time.isoformat(),
                    "location": appointment.location,
                    "organizer_id": appointment.organizer_id,
                    "attendee_id": appointment.attendee_id,
                    "lead_id": appointment.lead_id,
                    "status": appointment.status,
                }
                for appointment in appointments
            ],
        }


async def _email_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    """
    Production email tool backed by the existing EmailIntegration.

    Security boundary:
    - The execution context is trusted runtime data.
    - The model cannot select or modify the tenant context.
    - Email sending still requires the agent contract's send_email permission.
    - SMTP credentials remain inside EmailIntegration/settings.
    """
    context = params.get("_execution_context")

    if not isinstance(context, dict):
        return {
            "success": False,
            "status": "invalid_execution_context",
            "error": "Trusted execution context is required",
        }

    org_id = context.get("org_id")

    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "error": "Execution context must contain a valid org_id",
        }

    to = params.get("to")
    subject = params.get("subject")
    body = params.get("body")
    html = params.get("html")

    if not isinstance(to, str) or not to.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "email",
            "error": "to is required",
        }

    if not isinstance(subject, str) or not subject.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "email",
            "error": "subject is required",
        }

    if not isinstance(body, str) or not body.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "email",
            "error": "body is required",
        }

    if html is not None and not isinstance(html, str):
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "email",
            "error": "html must be a string when provided",
        }

    # First try the tenant's own connected Gmail OAuth account (500-2,000 free/day per user).
    try:
        from app.routers.google import send_via_tenant_gmail

        async with async_session_factory() as db:
            ok, gmail_data = await send_via_tenant_gmail(
                db=db,
                org_id=org_id,
                to=to.strip(),
                subject=subject.strip(),
                body=body,
                html=html,
            )
        if ok:
            return {
                "success": True,
                "status": "executed",
                "tool": "email",
                "data": gmail_data,
            }
    except Exception:
        pass

    integration = EmailIntegration()

    result = await integration.send_email(
        to=to.strip(),
        subject=subject.strip(),
        body=body,
        html=html,
    )

    if not result.success:
        return {
            "success": False,
            "status": "email_send_failed",
            "tool": "email",
            "error": result.error or "Email delivery failed",
        }

    return {
        "success": True,
        "status": "executed",
        "tool": "email",
        "data": result.data or {},
    }


async def _workflow_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    """
    Tenant-safe workflow tool.

    The workflow ID and execution context are trusted runtime inputs.
    The workflow definition itself is always loaded by org_id from the
    authenticated agent execution context.
    """
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")

    if not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "workflow",
            "error": "org_id is required in execution context",
        }

    action = params.get("action", "get_workflow")

    if action not in {"get_workflow", "list_workflows"}:
        return {
            "success": False,
            "status": "unsupported_action",
            "tool": "workflow",
            "error": "Workflow tool supports only get_workflow and list_workflows",
        }

    async with async_session_factory() as db:
        if action == "get_workflow":
            workflow_id = params.get("workflow_id")

            if not isinstance(workflow_id, str) or not workflow_id.strip():
                return {
                    "success": False,
                    "status": "invalid_parameters",
                    "tool": "workflow",
                    "error": "workflow_id is required",
                }

            result = await db.execute(
                select(Workflow).where(
                    Workflow.id == workflow_id.strip(),
                    Workflow.org_id == org_id,
                )
            )
            workflow = result.scalar_one_or_none()

            if workflow is None:
                return {
                    "success": False,
                    "status": "not_found",
                    "tool": "workflow",
                    "error": "Workflow not found",
                }

            return {
                "success": True,
                "status": "executed",
                "tool": "workflow",
                "action": action,
                "data": {
                    "id": workflow.id,
                    "org_id": workflow.org_id,
                    "name": workflow.name,
                    "trigger_type": workflow.trigger_type,
                    "actions": workflow.actions,
                    "is_active": workflow.is_active,
                    "created_at": (
                        workflow.created_at.isoformat()
                        if workflow.created_at
                        else None
                    ),
                    "updated_at": (
                        workflow.updated_at.isoformat()
                        if workflow.updated_at
                        else None
                    ),
                },
            }

        result = await db.execute(
            select(Workflow)
            .where(Workflow.org_id == org_id)
            .order_by(Workflow.created_at.desc())
        )
        workflows = result.scalars().all()

        return {
            "success": True,
            "status": "executed",
            "tool": "workflow",
            "action": action,
            "data": {
                "items": [
                    {
                        "id": workflow.id,
                        "org_id": workflow.org_id,
                        "name": workflow.name,
                        "trigger_type": workflow.trigger_type,
                        "actions": workflow.actions,
                        "is_active": workflow.is_active,
                    }
                    for workflow in workflows
                ],
                "count": len(workflows),
            },
        }


async def _analytics_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "analytics",
            "error": "org_id is required in execution context",
        }

    from app.services.analytics_service import AnalyticsService

    metric = params.get("metric")
    if isinstance(metric, str) and metric.strip():
        latest = await AnalyticsService.get_latest_metric(
            org_id=org_id,
            metric=metric.strip(),
        )
        return {
            "success": True,
            "status": "executed",
            "tool": "analytics",
            "data": latest,
        }

    stats = await AnalyticsService.get_dashboard_stats(org_id=org_id)
    return {
        "success": True,
        "status": "executed",
        "tool": "analytics",
        "data": stats,
    }


async def _leads_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "leads",
            "error": "org_id is required in execution context",
        }

    action = params.get("action", "list_leads")
    if action == "score_lead":
        lead_id = params.get("lead_id")
        if not isinstance(lead_id, str) or not lead_id.strip():
            return {
                "success": False,
                "status": "invalid_parameters",
                "tool": "leads",
                "error": "lead_id is required for score_lead",
            }
        async with async_session_factory() as db:
            result = await db.execute(
                select(Lead).where(
                    Lead.id == lead_id.strip(),
                    Lead.org_id == org_id,
                )
            )
            lead = result.scalar_one_or_none()
            if lead is None:
                return {
                    "success": False,
                    "status": "not_found",
                    "tool": "leads",
                    "error": "Lead not found",
                }
            score = 0
            if lead.email:
                score += 20
            if lead.phone:
                score += 20
            if lead.company:
                score += 25
            if lead.source:
                score += 15
            if lead.notes:
                score += 10
            if lead.status in {"qualified", "contacted"}:
                score += 10
            lead.score = min(score, 100)
            await db.commit()
            return {
                "success": True,
                "status": "executed",
                "tool": "leads",
                "action": "score_lead",
                "lead_id": lead.id,
                "score": lead.score,
            }

    return await _crm_lead_tool(params)


async def _deals_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "deals",
            "error": "org_id is required in execution context",
        }

    async with async_session_factory() as db:
        result = await db.execute(
            select(Deal)
            .where(Deal.org_id == org_id)
            .order_by(Deal.created_at.desc())
            .limit(50)
        )
        deals = result.scalars().all()
        total_value = sum(float(d.value or 0) for d in deals)
        won_value = sum(
            float(d.value or 0) for d in deals if d.stage in {"closed_won", "won"}
        )
        return {
            "success": True,
            "status": "executed",
            "tool": "deals",
            "count": len(deals),
            "total_pipeline_usd": round(total_value, 2),
            "won_revenue_usd": round(won_value, 2),
            "deals": [
                {
                    "id": d.id,
                    "title": d.title,
                    "value": float(d.value or 0),
                    "stage": d.stage,
                    "probability": d.probability,
                }
                for d in deals
            ],
        }


async def _reports_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "reports",
            "error": "org_id is required in execution context",
        }

    from app.services.analytics_service import AnalyticsService

    stats = await AnalyticsService.get_dashboard_stats(org_id=org_id)
    deals_summary = await _deals_tool(params)
    return {
        "success": True,
        "status": "executed",
        "tool": "reports",
        "report": {
            "org_id": org_id,
            "metrics": stats,
            "pipeline_summary": {
                "total_deals": deals_summary.get("count", 0),
                "total_pipeline_usd": deals_summary.get("total_pipeline_usd", 0.0),
                "won_revenue_usd": deals_summary.get("won_revenue_usd", 0.0),
            },
        },
    }


async def _database_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    """Read-only tenant-scoped record counts. Never executes raw SQL."""
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "database",
            "error": "org_id is required in execution context",
        }

    models = {
        "leads": Lead,
        "contacts": Contact,
        "customers": Customer,
        "deals": Deal,
        "tasks": Task,
        "appointments": Appointment,
        "workflows": Workflow,
        "campaigns": Campaign,
    }
    counts: Dict[str, int] = {}
    async with async_session_factory() as db:
        for name, model in models.items():
            value = (
                await db.execute(
                    select(func.count()).select_from(model).where(model.org_id == org_id)
                )
            ).scalar_one()
            counts[name] = int(value)

    return {
        "success": True,
        "status": "executed",
        "tool": "database",
        "counts": counts,
    }


async def _agents_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "agents",
            "error": "org_id is required in execution context",
        }

    items = [
        {
            "id": contract.id,
            "name": contract.name,
            "capabilities": list(contract.capabilities),
            "allowed_tools": list(contract.allowed_tools),
            "required_permissions": list(contract.required_permissions),
        }
        for contract in AGENT_CONTRACTS.values()
    ]
    return {
        "success": True,
        "status": "executed",
        "tool": "agents",
        "count": len(items),
        "agents": items,
    }


async def _whatsapp_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "whatsapp",
            "error": "org_id is required in execution context",
        }

    to = params.get("to")
    message = params.get("message")
    if not isinstance(to, str) or not to.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "whatsapp",
            "error": "to is required",
        }
    if not isinstance(message, str) or not message.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "whatsapp",
            "error": "message is required",
        }

    # Prefer tenant's own WhatsApp Business Cloud API credentials when connected.
    tenant_token = None
    tenant_phone_id = None
    try:
        from app.models import Integration

        async with async_session_factory() as db:
            wa_res = await db.execute(
                select(Integration).where(
                    Integration.org_id == org_id,
                    Integration.provider == "whatsapp",
                    Integration.status == "active",
                )
            )
            wa_row = wa_res.scalar_one_or_none()
            if wa_row and isinstance(wa_row.config, dict):
                tenant_token = wa_row.config.get("access_token")
                tenant_phone_id = wa_row.config.get("phone_number_id")
    except Exception:
        pass

    if tenant_token and tenant_phone_id:
        import httpx
        from app.config import settings as app_settings

        ver = (app_settings.WHATSAPP_API_VERSION or "").strip().rstrip("/")
        url = (
            f"https://graph.facebook.com/{ver}/{tenant_phone_id}/messages"
            if ver
            else f"https://graph.facebook.com/{tenant_phone_id}/messages"
        )
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(
                    url,
                    headers={
                        "Authorization": f"Bearer {tenant_token}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "messaging_product": "whatsapp",
                        "to": to.strip(),
                        "type": "text",
                        "text": {"body": message.strip()},
                    },
                )
            if resp.is_success:
                return {
                    "success": True,
                    "status": "executed",
                    "tool": "whatsapp",
                    "data": resp.json(),
                }
            return {
                "success": False,
                "status": "whatsapp_send_failed",
                "tool": "whatsapp",
                "error": f"WHATSAPP_API_ERROR:{resp.status_code}",
            }
        except Exception as exc:
            return {
                "success": False,
                "status": "whatsapp_send_failed",
                "tool": "whatsapp",
                "error": str(exc),
            }

    result = await WhatsAppIntegration().send_message(
        to=to.strip(),
        message=message.strip(),
    )
    if not result.success:
        return {
            "success": False,
            "status": "whatsapp_send_failed",
            "tool": "whatsapp",
            "error": result.error or "WhatsApp send failed",
        }

    return {
        "success": True,
        "status": "executed",
        "tool": "whatsapp",
        "data": result.data or {},
    }


async def _voice_tool(params: Dict[str, Any]) -> Dict[str, Any]:
    context = params.get("_execution_context") or {}
    org_id = context.get("org_id")
    if not isinstance(org_id, str) or not org_id:
        return {
            "success": False,
            "status": "invalid_execution_context",
            "tool": "voice",
            "error": "org_id is required in execution context",
        }

    text = params.get("text")
    if not isinstance(text, str) or not text.strip():
        return {
            "success": False,
            "status": "invalid_parameters",
            "tool": "voice",
            "error": "text is required",
        }

    voice = params.get("voice")
    result = await VoiceIntegration().synthesize(
        text=text.strip(),
        voice=voice if isinstance(voice, str) else None,
    )
    if not result.success:
        return {
            "success": False,
            "status": "voice_synthesis_failed",
            "tool": "voice",
            "error": result.error or "Voice synthesis failed",
        }

    return {
        "success": True,
        "status": "executed",
        "tool": "voice",
        "data": result.data or {},
    }


tool_registry = ToolRegistry()

# Built-in production tools covering all 20 AI agent contracts.
tool_registry.register("crm", _crm_lead_tool)
tool_registry.register("email", _email_tool)
tool_registry.register("calendar", _calendar_tool)
tool_registry.register("workflow", _workflow_tool)
tool_registry.register("analytics", _analytics_tool)
tool_registry.register("leads", _leads_tool)
tool_registry.register("deals", _deals_tool)
tool_registry.register("reports", _reports_tool)
tool_registry.register("database", _database_tool)
tool_registry.register("agents", _agents_tool)
tool_registry.register("whatsapp", _whatsapp_tool)
tool_registry.register("voice", _voice_tool)
