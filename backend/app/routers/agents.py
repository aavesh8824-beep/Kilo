import json

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse

from app.agents.registry import registry
from app.ai.gateway import ai_gateway
from app.ai.router import ModelRouter
from app.auth.dependencies import get_current_active_user
from app.models.user import User
from app.schemas.ai import AICompletionRequest, AICompletionResponse
from app.schemas.agent import AgentTask

router = APIRouter()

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


@router.post("/agents/{agent_id}/execute", response_model=dict)
async def execute_agent(
    agent_id: str,
    task: AgentTask,
    current_user: User = Depends(get_current_active_user),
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
            from app.ai.prompts import get_prompt

            prompt = get_prompt(request.agent_id, {**safe_context, "prompt": request.prompt})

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
