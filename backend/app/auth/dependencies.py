from datetime import datetime, timezone
from typing import Optional

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from ..database import get_db
from ..models.user import User
from ..models import AuthSession, Organization
from .utils import decode_token

ACCESS_TOKEN_COOKIE = "growthai_access_token"
REFRESH_TOKEN_COOKIE = "growthai_refresh_token"

security = HTTPBearer(auto_error=False)


def unauthorized(detail: str = "Could not validate credentials"):
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


async def get_current_user(
    request: Request,
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    token: Optional[str] = None
    if credentials and credentials.credentials:
        token = credentials.credentials
    else:
        token = request.cookies.get(ACCESS_TOKEN_COOKIE)

    if not token:
        raise unauthorized("Not authenticated")

    payload = decode_token(token, expected_type="access")

    if payload is None:
        raise unauthorized()

    user_id = payload.get("sub")
    if not user_id:
        raise unauthorized()

    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()

    if user is None:
        raise unauthorized("User not found")

    if not user.is_active:
        raise unauthorized("Inactive user")

    organization_result = await db.execute(
        select(Organization).where(Organization.id == user.org_id)
    )
    organization = organization_result.scalar_one_or_none()

    if organization is None or not organization.is_active:
        raise unauthorized("Inactive organization")

    token_org_id = payload.get("org_id")
    if token_org_id and token_org_id != user.org_id:
        raise unauthorized("Token organization mismatch")

    # New access tokens are linked to the refresh session through "sid".
    # Tokens issued before this change may lack "sid"; they are temporarily
    # accepted for backward compatibility until they expire.
    session_id = payload.get("sid")

    if session_id:
        session_result = await db.execute(
            select(AuthSession).where(
                AuthSession.id == session_id,
                AuthSession.user_id == user.id,
            )
        )
        session = session_result.scalar_one_or_none()

        if (
            session is None
            or session.revoked_at is not None
            or session.expires_at <= datetime.now(timezone.utc).replace(tzinfo=None)
        ):
            raise unauthorized("Access session has expired or been revoked")

    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Inactive user",
        )
    return current_user


async def get_current_superuser(
    current_user: User = Depends(get_current_active_user),
) -> User:
    if current_user.role not in ["owner", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )
    return current_user
