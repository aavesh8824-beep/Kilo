"""Secure Owner account bootstrap CLI.

Reads OWNER_EMAIL and OWNER_PASSWORD strictly from environment variables
so credentials are never hardcoded in source control.

Usage:
    OWNER_EMAIL="owner@yourdomain.com" OWNER_PASSWORD="StrongPassword123!" \
        python -m app.scripts.bootstrap_owner
"""

import asyncio
import sys

from sqlalchemy import select

from app.auth.utils import hash_password
from app.config import settings
from app.database import async_session_factory
from app.models.organization import Organization
from app.models.user import User


async def bootstrap_owner() -> int:
    owner_email = settings.OWNER_EMAIL.strip().lower()
    owner_password = settings.OWNER_PASSWORD

    if not owner_email or "@" not in owner_email:
        print("ERROR: Set a valid OWNER_EMAIL environment variable.", file=sys.stderr)
        return 1

    if not owner_password or len(owner_password) < 12:
        print(
            "ERROR: Set OWNER_PASSWORD with at least 12 characters in the environment.",
            file=sys.stderr,
        )
        return 1

    async with async_session_factory() as db:
        org_result = await db.execute(
            select(Organization).where(Organization.slug == "growthai-owner")
        )
        owner_org = org_result.scalar_one_or_none()

        if owner_org is None:
            owner_org = Organization(
                name="GrowthAI Owner",
                slug="growthai-owner",
                plan="autonomous",
                is_active=True,
            )
            db.add(owner_org)
            await db.flush()

        user_result = await db.execute(
            select(User).where(User.email == owner_email)
        )
        owner_user = user_result.scalar_one_or_none()

        if owner_user is None:
            owner_user = User(
                email=owner_email,
                hashed_password=hash_password(owner_password),
                full_name="GrowthAI Owner",
                role="owner",
                org_id=owner_org.id,
                is_verified=True,
                is_active=True,
            )
            db.add(owner_user)
            action = "created"
        else:
            owner_user.role = "owner"
            owner_user.hashed_password = hash_password(owner_password)
            owner_user.is_verified = True
            owner_user.is_active = True
            action = "updated"

        await db.commit()

    print(f"OK: Owner account {action} for {owner_email}")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(bootstrap_owner()))
