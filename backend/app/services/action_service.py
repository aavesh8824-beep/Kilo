from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory
from app.models import Outcome
from app.services.audit_service import AuditService


class ActionStatus(str, Enum):
    AI_DECISION = "AI_DECISION"
    ACTION_PLAN = "ACTION_PLAN"
    PERMISSION_CHECK = "PERMISSION_CHECK"
    TOOL_SELECTION = "TOOL_SELECTION"
    EXECUTING = "EXECUTING"
    RESULT = "RESULT"
    VERIFICATION = "VERIFICATION"
    OUTCOME = "OUTCOME"


_ACTION_TOOL_MAP: Dict[str, str] = {
    "send_email": "email",
    "list_leads": "crm",
    "get_lead": "crm",
    "create_lead": "crm",
    "create_appointment": "calendar",
    "list_appointments": "calendar",
    "get_workflow": "workflow",
    "list_workflows": "workflow",
}

_BLOCKED_PARAM_KEYS = {
    "org_id",
    "user_id",
    "permissions",
    "authorization",
    "authorization_token",
    "access_token",
    "refresh_token",
    "token",
    "api_key",
    "_execution_context",
}


class ActionEngine:
    @staticmethod
    def _resolve_tool(plan: Dict[str, Any]) -> Optional[str]:
        explicit_tool = plan.get("tool")
        if isinstance(explicit_tool, str) and explicit_tool.strip():
            return explicit_tool.strip()

        action = plan.get("action")
        if isinstance(action, str) and action.strip():
            return _ACTION_TOOL_MAP.get(action.strip())

        return None

    @staticmethod
    def _sanitize_params(plan: Dict[str, Any]) -> Dict[str, Any]:
        raw_params = plan.get("params")
        if raw_params is None:
            raw_params = plan.get("parameters", {})
        if not isinstance(raw_params, dict):
            return {}

        sanitized = {
            key: value
            for key, value in raw_params.items()
            if key not in _BLOCKED_PARAM_KEYS
        }

        action = plan.get("action")
        if (
            isinstance(action, str)
            and action.strip() in {"list_leads", "get_lead", "create_appointment", "list_appointments", "get_workflow", "list_workflows"}
            and "action" not in sanitized
        ):
            sanitized["action"] = action.strip()

        return sanitized

    @staticmethod
    async def _persist_outcome(
        org_id: str,
        user_id: Optional[str],
        action: Optional[str],
        entity_type: str,
        entity_id: str,
        technical_status: str,
        business_status: str,
        data: Dict[str, Any],
        db: Optional[AsyncSession] = None,
    ) -> Optional[str]:
        async def _write(session: AsyncSession) -> str:
            outcome = Outcome(
                org_id=org_id,
                entity_type=entity_type,
                entity_id=entity_id,
                lifecycle_status="OUTCOME_RECORDED",
                technical_status=technical_status,
                business_status=business_status,
                data=data,
            )
            session.add(outcome)
            await session.flush()

            await AuditService.record(
                db=session,
                org_id=org_id,
                user_id=user_id,
                action="EXECUTE_ACTION",
                entity_type=entity_type,
                entity_id=entity_id,
                changes={
                    "action": action,
                    "technical_status": technical_status,
                    "business_status": business_status,
                },
            )
            return outcome.id

        try:
            if db is not None:
                return await _write(db)

            async with async_session_factory() as session:
                outcome_id = await _write(session)
                await session.commit()
                return outcome_id
        except Exception:
            return None

    @staticmethod
    async def execute_plan(
        plan: Dict[str, Any],
        context: Dict[str, Any],
        db: Optional[AsyncSession] = None,
    ) -> Dict[str, Any]:
        timestamp = datetime.now(timezone.utc).isoformat()
        steps: List[str] = [ActionStatus.AI_DECISION.value]

        if not isinstance(plan, dict) or not plan.get("action"):
            return {
                "action": None,
                "status": ActionStatus.OUTCOME.value,
                "steps": steps,
                "result": {
                    "success": False,
                    "status": "invalid_action_plan",
                    "error": "Action plan must include a non-empty action",
                },
                "timestamp": timestamp,
            }

        action = str(plan["action"]).strip()
        steps.append(ActionStatus.ACTION_PLAN.value)

        if not isinstance(context, dict):
            context = {}

        org_id = context.get("org_id")
        user_id = context.get("user_id")
        agent_id = context.get("agent_id")
        permissions = context.get("permissions") or []
        entity_type = str(context.get("entity_type") or "action")
        entity_id = str(context.get("entity_id") or action)

        steps.append(ActionStatus.PERMISSION_CHECK.value)
        if not isinstance(org_id, str) or not org_id.strip():
            return {
                "action": action,
                "status": ActionStatus.OUTCOME.value,
                "steps": steps,
                "result": {
                    "success": False,
                    "status": "invalid_execution_context",
                    "error": "Trusted execution context with org_id is required",
                },
                "timestamp": timestamp,
            }

        if not isinstance(permissions, list):
            return {
                "action": action,
                "status": ActionStatus.OUTCOME.value,
                "steps": steps,
                "result": {
                    "success": False,
                    "status": "permission_denied",
                    "error": "permissions must be a list",
                },
                "timestamp": timestamp,
            }

        steps.append(ActionStatus.TOOL_SELECTION.value)
        from app.agents.tool_registry import tool_registry

        tool_name = ActionEngine._resolve_tool(plan)
        if not tool_name or not tool_registry.has_tool(tool_name):
            result = {
                "success": False,
                "status": "tool_not_registered",
                "error": f"No registered tool found for action '{action}'",
            }
            outcome_id = await ActionEngine._persist_outcome(
                org_id=org_id.strip(),
                user_id=user_id if isinstance(user_id, str) else None,
                action=action,
                entity_type=entity_type,
                entity_id=entity_id,
                technical_status="failed",
                business_status="failed",
                data={"action": action, "result": result},
                db=db,
            )
            return {
                "action": action,
                "tool": tool_name,
                "status": ActionStatus.OUTCOME.value,
                "steps": steps,
                "outcome_id": outcome_id,
                "result": result,
                "timestamp": timestamp,
            }

        if not isinstance(agent_id, str) or not agent_id.strip():
            result = {
                "success": False,
                "status": "permission_denied",
                "tool": tool_name,
                "error": "agent_id is required in execution context for permission enforcement",
            }
            outcome_id = await ActionEngine._persist_outcome(
                org_id=org_id.strip(),
                user_id=user_id if isinstance(user_id, str) else None,
                action=action,
                entity_type=entity_type,
                entity_id=entity_id,
                technical_status="failed",
                business_status="failed",
                data={"action": action, "tool": tool_name, "result": result},
                db=db,
            )
            return {
                "action": action,
                "tool": tool_name,
                "status": ActionStatus.OUTCOME.value,
                "steps": steps,
                "outcome_id": outcome_id,
                "result": result,
                "timestamp": timestamp,
            }

        params = ActionEngine._sanitize_params(plan)
        trusted_context = {
            **context,
            "org_id": org_id.strip(),
            "user_id": user_id if isinstance(user_id, str) else None,
            "agent_id": agent_id.strip(),
            "permissions": permissions,
        }

        steps.append(ActionStatus.EXECUTING.value)
        result = await tool_registry.execute(
            agent_id=agent_id.strip(),
            tool=tool_name,
            params=params,
            permissions=permissions,
            context=trusted_context,
        )

        steps.append(ActionStatus.RESULT.value)
        verified = isinstance(result, dict) and bool(result.get("success"))
        steps.append(ActionStatus.VERIFICATION.value)

        technical_status = "success" if verified else "failed"
        business_status = "success" if verified else "failed"

        outcome_id = await ActionEngine._persist_outcome(
            org_id=org_id.strip(),
            user_id=user_id if isinstance(user_id, str) else None,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            technical_status=technical_status,
            business_status=business_status,
            data={"action": action, "tool": tool_name, "result": result},
            db=db,
        )

        steps.append(ActionStatus.OUTCOME.value)

        return {
            "action": action,
            "tool": tool_name,
            "status": ActionStatus.OUTCOME.value,
            "verified": verified,
            "steps": steps,
            "outcome_id": outcome_id,
            "result": result,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
