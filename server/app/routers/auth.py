from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.schemas import RegisterRequest
from app.services import user_service, chat_service
from app.constants import CHATS_PER_SESSION
from app.utils.response import success_response, error_response

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    if not req.consent_accepted:
        return error_response("You must accept the consent to use CurioBot.")

    existing_user = await user_service.get_user_by_email(db, req.email)

    if existing_user:
        session = await user_service.get_session_by_user(db, existing_user.id)
        if not session:
            return error_response("Session not found for this user.")

        chat_count = await chat_service.count_session_chats(db, session.id)
        if chat_count >= CHATS_PER_SESSION:
            return error_response(
                f"All {CHATS_PER_SESSION} chats have been used. Session limit reached.",
                {"session_id": session.id, "total_chats": chat_count, "remaining_chats": 0},
            )

        return success_response("Welcome back!", {
            "session_id": session.id,
            "email": existing_user.email,
            "total_chats": chat_count,
            "remaining_chats": CHATS_PER_SESSION - chat_count,
            "is_new_user": False,
        })

    user, session = await user_service.create_user_and_session(db, req.email, req.consent_accepted)
    await db.commit()

    return success_response("Registration successful! Welcome to CurioBot!", {
        "session_id": session.id,
        "email": user.email,
        "total_chats": 0,
        "remaining_chats": CHATS_PER_SESSION,
        "is_new_user": True,
    })
