from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status

from app.auth.dependencies import get_current_active_user
from app.integrations.google import GoogleOAuthIntegration
from app.models.user import User

router = APIRouter()


@router.get("/login")
async def google_login(state: Optional[str] = None):
    google = GoogleOAuthIntegration()
    if not google.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured",
        )
    return {"auth_url": google.get_authorization_url(state=state)}


@router.get("/callback")
async def google_callback(code: str, current_user: User = Depends(get_current_active_user)):
    google = GoogleOAuthIntegration()
    result = await google.exchange_code(code)
    if not result.success:
        status_code = (
            status.HTTP_503_SERVICE_UNAVAILABLE
            if result.error == "NOT_CONFIGURED"
            else status.HTTP_502_BAD_GATEWAY
        )
        raise HTTPException(
            status_code=status_code,
            detail=result.error or "Google token exchange failed",
        )
    return {
        "success": True,
        "org_id": current_user.org_id,
        "tokens": result.data,
    }
