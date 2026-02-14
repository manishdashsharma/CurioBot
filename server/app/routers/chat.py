from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.schemas import StartChatRequest, SendMessageRequest
from app.services import user_service, chat_service
from app.constants import VALID_PROVIDERS
from app.utils.response import success_response, error_response

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/start")
async def start_chat(req: StartChatRequest, db: AsyncSession = Depends(get_db)):
    session = await user_service.get_session(db, req.session_id)
    if not session:
        return error_response("Invalid session.")

    if req.provider not in VALID_PROVIDERS:
        return error_response(f"Invalid provider. Choose from: {', '.join(VALID_PROVIDERS)}")

    try:
        chat, welcome_message = await chat_service.create_chat(
            db, session, req.provider, req.topic, req.initial_message
        )
        await db.commit()
    except ValueError as e:
        return error_response(str(e))

    return success_response("Chat started! Let's learn together!", {
        "chat_id": chat.id,
        "provider": chat.provider,
        "topic": chat.topic,
        "max_messages": chat.max_messages,
        "welcome_message": welcome_message,
    })


@router.post("/{chat_id}/message")
async def send_message(chat_id: str, req: SendMessageRequest, db: AsyncSession = Depends(get_db)):
    session = await user_service.get_session(db, req.session_id)
    if not session:
        return error_response("Invalid session.")

    try:
        chat, ai_response = await chat_service.send_message(db, chat_id, req.session_id, req.content)
        await db.commit()
    except ValueError as e:
        await db.commit()
        return error_response(str(e))

    return success_response("Here's what I found!", {
        "chat_id": chat.id,
        "ai_response": ai_response,
        "user_message_count": chat.user_message_count,
        "max_messages": chat.max_messages,
        "remaining_messages": chat.max_messages - chat.user_message_count,
        "status": chat.status,
    })


@router.get("/{chat_id}/history")
async def get_history(chat_id: str, session_id: str = Query(...), db: AsyncSession = Depends(get_db)):
    chat = await chat_service.get_chat(db, chat_id, session_id)
    if not chat:
        return error_response("Chat not found.")

    return success_response("Chat history retrieved.", {
        "chat_id": chat.id,
        "provider": chat.provider,
        "topic": chat.topic,
        "status": chat.status,
        "user_message_count": chat.user_message_count,
        "max_messages": chat.max_messages,
        "messages": chat.messages,
    })
