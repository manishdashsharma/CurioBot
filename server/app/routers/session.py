from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services import user_service, chat_service
from app.constants import CHATS_PER_SESSION
from app.utils.response import success_response, error_response

router = APIRouter(prefix="/session", tags=["session"])


@router.get("/{session_id}/status")
async def session_status(session_id: str, db: AsyncSession = Depends(get_db)):
    session = await user_service.get_session(db, session_id)
    if not session:
        return error_response("Session not found.")

    chats = await chat_service.get_session_chats(db, session_id)
    chat_summaries = [
        {
            "chat_id": c.id,
            "provider": c.provider,
            "topic": c.topic,
            "status": c.status,
            "user_message_count": c.user_message_count,
            "max_messages": c.max_messages,
            "created_at": c.created_at.isoformat(),
        }
        for c in chats
    ]

    return success_response("Session status retrieved.", {
        "session_id": session.id,
        "email": session.email,
        "total_chats": len(chats),
        "remaining_chats": CHATS_PER_SESSION - len(chats),
        "chats": chat_summaries,
    })
