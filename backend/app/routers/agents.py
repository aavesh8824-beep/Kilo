import json
import time
from collections import defaultdict, deque

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.registry import registry
from app.ai.gateway import ai_gateway
from app.ai.router import ModelRouter
from app.auth.dependencies import get_current_active_user
from app.config import settings
from app.database import get_db
from app.models import Subscription
from app.models.user import User
from app.routers.auth import is_platform_owner
from app.schemas.ai import AICompletionRequest, AICompletionResponse
from app.schemas.agent import AgentTask
from app.services.billing_service import BillingService

router = APIRouter()

_PUBLIC_CMD_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_PUBLIC_CMD_LIMIT = 15
_PUBLIC_CMD_WINDOW_SEC = 60.0


class PublicCommandRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)


def _check_public_rate_limit(client_key: str) -> None:
    now = time.monotonic()
    # Prevent unbounded memory growth from distributed IPs
    if len(_PUBLIC_CMD_BUCKETS) > 1000:
        stale = [k for k, v in _PUBLIC_CMD_BUCKETS.items() if not v or now - v[-1] > _PUBLIC_CMD_WINDOW_SEC]
        for k in stale:
            _PUBLIC_CMD_BUCKETS.pop(k, None)
    bucket = _PUBLIC_CMD_BUCKETS[client_key]
    while bucket and now - bucket[0] > _PUBLIC_CMD_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= _PUBLIC_CMD_LIMIT:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a minute and try again.",
        )
    bucket.append(now)


def _pick_recommendation(message: str) -> dict:
    low = message.lower()
    if any(k in low for k in ("price", "pricing", "usd", "plan", "cost", "buy", "hire", "small", "mini", "कीमत", "प्लान", "खरीद")):
        return {
            "suggested_plan": "small",
            "action_label": "View Small & Big Biz Plans (USD)",
            "action_url": "/#pricing",
        }
    if any(k in low for k in ("website", "audit", "analyze", "seo", "वेबसाइट", "स्कैन")):
        return {
            "suggested_plan": "standard",
            "action_label": "Analyze My Website",
            "action_url": "/analyze",
        }
    if any(k in low for k in ("dashboard", "workspace", "crm", "leads", "brief", "डैशबोर्ड")):
        return {
            "suggested_plan": "micro",
            "action_label": "Open Live Dashboard",
            "action_url": "/dashboard",
        }
    if any(k in low for k in ("gmail", "email", "whatsapp", "setting", "login", "connect", "सेटिंग")):
        return {
            "suggested_plan": "premium",
            "action_label": "Open Settings & Connect Gmail",
            "action_url": "/settings",
        }
    if any(k in low for k in ("all", "20", "autonomous", "enterprise", "पूरी टीम", "बड़ा")):
        return {
            "suggested_plan": "autonomous",
            "action_label": "Hire All 20 Agents",
            "action_url": "/billing?plan=autonomous",
        }
    return {
        "suggested_plan": "small",
        "action_label": "Start Small Biz ($79.20–$239.20/mo)",
        "action_url": "/billing?plan=micro",
    }

_BLOCKED_CONTEXT_KEYS = {
    "org_id",
    "user_id",
    "permissions",
    "authorization",
    "authorization_token",
    "access_token",
    "refresh_token",
    "token",
    "api_key",
}


@router.get("/agents", response_model=list[dict])
async def list_agents(
    current_user: User = Depends(get_current_active_user),
):
    return registry.list_agents()


async def _enforce_plan_entitlement(
    db: AsyncSession,
    user: User,
    agent_id: str,
) -> None:
    """Enforce subscription expiry & plan agent_limit (platform owner stays 100% exempt)."""
    if is_platform_owner(user):
        return

    res = await db.execute(
        select(Subscription)
        .where(Subscription.org_id == user.org_id)
        .order_by(Subscription.created_at.desc())
        .limit(1)
    )
    sub = res.scalar_one_or_none()

    if sub is None:
        return

    if not BillingService.is_subscription_active(sub):
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Your subscription period has ended. Please renew on /billing to keep running agents.",
        )

    plan = BillingService.get_plan(sub.plan)
    if not plan:
        return

    allowed_ids = BillingService.get_allowed_agent_ids(sub.plan)
    limit = int(plan.get("agent_limit", 20))
    if limit < 20 and agent_id in registry_agent_ids() and agent_id not in allowed_ids:
        if not BillingService.can_deploy_agent(sub.plan, limit):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Your {plan['name']} plan includes up to {limit} AI "
                    f"{'agent' if limit == 1 else 'agents'}. Upgrade on /billing to unlock '{agent_id}'."
                ),
            )


def registry_agent_ids() -> set[str]:
    return {str(a.get("id", "")) for a in registry.list_agents()}


@router.post("/agents/{agent_id}/execute", response_model=dict)
async def execute_agent(
    agent_id: str,
    task: AgentTask,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    if agent_id != task.agent_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Agent ID mismatch",
        )

    if task.org_id != current_user.org_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Task does not belong to the current organization",
        )

    await _enforce_plan_entitlement(db, current_user, agent_id)

    agent = registry.get(agent_id)
    if agent is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found",
        )

    contract = registry.get_contract(agent_id)
    if contract is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent contract not found",
        )

    missing_permissions = [
        permission
        for permission in contract.required_permissions
        if permission not in task.permissions
    ]

    if missing_permissions:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "message": "Required agent permissions are missing",
                "missing_permissions": missing_permissions,
            },
        )

    if task.authorization_required:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Explicit authorization is required before agent execution",
        )

    execution_context = {
        **task.context,
        "org_id": current_user.org_id,
        "user_id": current_user.id,
        "permissions": task.permissions,
        "task_id": task.task_id,
    }

    execution_task = {
        "task_id": task.task_id,
        "agent_id": agent_id,
        "input": task.input,
        "context": execution_context,
        "permissions": task.permissions,
    }

    result = await agent.execute(execution_task)

    return result


@router.post("/completions", response_model=AICompletionResponse)
async def ai_completion(
    request: AICompletionRequest,
    current_user: User = Depends(get_current_active_user),
):
    raw_context = request.context if isinstance(request.context, dict) else {}
    safe_context = {
        key: value
        for key, value in raw_context.items()
        if key not in _BLOCKED_CONTEXT_KEYS
    }
    safe_context["org_id"] = current_user.org_id
    safe_context["user_id"] = current_user.id

    if request.stream:
        prompt = request.prompt
        if request.agent_id:
            from app.ai.prompts import get_assistant_prompt, get_prompt

            if isinstance(request.prompt, str) and request.prompt.strip():
                prompt = get_assistant_prompt(request.agent_id, request.prompt, safe_context)
            else:
                prompt = get_prompt(request.agent_id, safe_context)

        async def event_stream():
            try:
                async for chunk in ai_gateway.stream(
                    prompt=prompt,
                    model=request.model,
                    max_tokens=request.max_tokens,
                    temperature=request.temperature,
                    context=safe_context,
                ):
                    if isinstance(chunk, str) and chunk.startswith("[ERROR]"):
                        payload = json.dumps({"chunk": "", "error": chunk, "done": True})
                        yield f"data: {payload}\n\n"
                        return
                    payload = json.dumps({"chunk": chunk, "done": False})
                    yield f"data: {payload}\n\n"
                yield f"data: {json.dumps({'chunk': '', 'done': True})}\n\n"
            except Exception as exc:
                payload = json.dumps({"chunk": "", "error": str(exc), "done": True})
                yield f"data: {payload}\n\n"

        return StreamingResponse(
            event_stream(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
            },
        )

    try:
        result = await ModelRouter.complete(
            prompt=request.prompt,
            agent_id=request.agent_id,
            model=request.model,
            max_tokens=request.max_tokens,
            temperature=request.temperature,
            context=safe_context,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI provider request failed",
        ) from exc

    if not isinstance(result, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Invalid AI provider response",
        )

    if result.get("error"):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={
                "message": "AI provider returned an error",
                "error": result.get("error"),
                "provider": result.get("provider"),
                "status_code": result.get("status_code"),
            },
        )

    return AICompletionResponse(
        text=str(result.get("text") or ""),
        model=str(result.get("model") or request.model or "unknown"),
        tokens_used=int(result.get("tokens_used") or 0),
        finish_reason=str(result.get("finish_reason") or "stop"),
        agent_id=request.agent_id,
        metadata={
            "provider": result.get("provider"),
        },
    )


@router.post("/public-command")
async def public_command_agent(
    payload: PublicCommandRequest,
    request: Request,
):
    client_ip = request.client.host if request.client else "unknown"
    _check_public_rate_limit(client_ip)

    rec = _pick_recommendation(payload.message)
    system_prompt = (
        "You are RevPilot's fast, helpful Voice & Chat Command Concierge. "
        "CRITICAL FACTS — never hallucinate other URLs: "
        "The ONLY official website URL is https://revpilothq.pages.dev (NEVER say growthai.com!). "
        "The live Website Analyzer is at https://revpilothq.pages.dev/analyze. "
        "Reply in the same language the user writes (Hindi, Hinglish, or English). "
        "Keep answers concise (max 3 short sentences). "
        "Small Business USD Plans (20% off first 2 mo): Mini Starter $79.20/mo (then $99, 1 agent), "
        "Small Biz $239.20/mo (then $299, 2 agents), Growth Lite $479.20/mo (then $599, 3 agents). "
        "Big Business USD Plans (20% off first 2 mo): Standard $1,599.20/mo (then $1,999, 4 agents), "
        "Premium $2,399.20/mo (then $2,999, 7 agents), Enterprise $3,199.20/mo (then $3,999, 13 agents), "
        "Autonomous $4,799.20/mo (then $5,999, all 20 agents). "
        "Features: 20 AI agent roles powered by 12 live tools, 21 Studio Neural Voices ($0), Gmail OAuth auto-messages & payment due-date reminders, "
        "Auto Proposal PDF, 1-click WhatsApp links, and live AI Website Scanner at /analyze. "
        "If the user asks to scan a website, guide them directly to click the Analyze My Website button.\n"
        f"User asks: {payload.message.strip()}"
    )

    reply_text = ""
    engine = "fallback"

    # Prefer Groq (ultra-fast <1s) first for interactive voice/chat speed!
    if settings.AI_FALLBACK_BASE_URL.strip() and settings.AI_FALLBACK_API_KEY.strip() and settings.AI_FALLBACK_MODEL.strip():
        from app.ai.providers.base import VLLMProvider

        fast_provider = VLLMProvider(
            base_url=settings.AI_FALLBACK_BASE_URL.strip(),
            api_key=settings.AI_FALLBACK_API_KEY.strip(),
        )
        fast_res = await fast_provider.generate(
            prompt=system_prompt,
            model=settings.AI_FALLBACK_MODEL.strip(),
            max_tokens=180,
            temperature=0.4,
        )
        if isinstance(fast_res, dict) and fast_res.get("text"):
            reply_text = str(fast_res["text"]).strip()
            engine = "groq-fast"

    if not reply_text:
        try:
            res = await ai_gateway.generate(
                prompt=system_prompt,
                max_tokens=220,
                temperature=0.4,
            )
            if isinstance(res, dict) and res.get("text"):
                reply_text = str(res["text"]).strip()
                engine = str(res.get("provider") or "primary")
        except Exception:
            pass

    if not reply_text:
        reply_text = (
            "I can help you launch RevPilot in 1 step! "
            "Start with Mini Starter ($79.20/mo promo, 1 AI agent) or Small Biz ($239.20/mo promo, 2 agents), "
            "or run a free website scan first."
        )

    return {
        "reply": reply_text,
        "engine": engine,
        **rec,
    }
