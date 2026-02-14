import hashlib
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.db_models import User, Session


def _email_hash(email: str) -> str:
    return hashlib.sha256(email.lower().strip().encode()).hexdigest()


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    email_hash = _email_hash(email)
    result = await db.execute(select(User).where(User.email_hash == email_hash))
    return result.scalar_one_or_none()


async def create_user_and_session(db: AsyncSession, email: str, consent_accepted: bool) -> tuple[User, Session]:
    now = datetime.now(timezone.utc)
    normalized = email.lower().strip()

    user = User(
        email=normalized,
        email_hash=_email_hash(normalized),
        consent_accepted=consent_accepted,
        consent_accepted_at=now if consent_accepted else None,
    )
    db.add(user)
    await db.flush()

    session = Session(
        user_id=user.id,
        email=normalized,
    )
    db.add(session)
    await db.flush()

    return user, session


async def get_session(db: AsyncSession, session_id: str) -> Session | None:
    result = await db.execute(select(Session).where(Session.id == session_id))
    return result.scalar_one_or_none()


async def get_session_by_user(db: AsyncSession, user_id: str) -> Session | None:
    result = await db.execute(select(Session).where(Session.user_id == user_id))
    return result.scalar_one_or_none()
