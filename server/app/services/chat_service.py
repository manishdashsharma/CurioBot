from datetime import datetime, timezone

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.constants import CHATS_PER_SESSION, PROVIDER_MESSAGE_LIMITS, SYSTEM_PROMPT, CHAT_STATUSES
from app.models.db_models import Chat, Session
from app.services.llm.factory import get_llm_provider


async def count_session_chats(db: AsyncSession, session_id: str) -> int:
    result = await db.execute(
        select(func.count()).select_from(Chat).where(Chat.session_id == session_id)
    )
    return result.scalar()


async def create_chat(
    db: AsyncSession, session: Session, provider: str, topic: str, initial_message: str | None = None
) -> tuple[Chat, str]:
    chat_count = await count_session_chats(db, session.id)
    if chat_count >= CHATS_PER_SESSION:
        raise ValueError(f"Chat limit reached. Maximum {CHATS_PER_SESSION} chats per session.")

    max_messages = PROVIDER_MESSAGE_LIMITS[provider]
    system_content = SYSTEM_PROMPT.format(topic=topic)
    now = datetime.now(timezone.utc).isoformat()

    system_msg = {"role": "system", "content": system_content, "timestamp": now}

    llm = get_llm_provider(provider)
    
    user_content = initial_message if initial_message else f"Hi! I want to learn about {topic}. Can you help me?"
    
    first_turn = [
        system_msg,
        {"role": "user", "content": user_content, "timestamp": now},
    ]
    welcome_response = await llm.generate_response(first_turn)

    messages = [
        system_msg,
        {"role": "user", "content": user_content, "timestamp": now},
        {"role": "assistant", "content": welcome_response, "timestamp": datetime.now(timezone.utc).isoformat()},
    ]

    chat = Chat(
        session_id=session.id,
        provider=provider,
        topic=topic,
        user_message_count=1,
        max_messages=max_messages,
        status=CHAT_STATUSES["active"],
        messages=messages,
    )
    db.add(chat)

    session.total_chats = chat_count + 1
    session.active_chat_id = chat.id

    await db.flush()
    return chat, welcome_response


async def send_message(db: AsyncSession, chat_id: str, session_id: str, content: str) -> tuple[Chat, str]:
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.session_id == session_id)
    )
    chat = result.scalar_one_or_none()
    if not chat:
        raise ValueError("Chat not found.")

    if chat.status != CHAT_STATUSES["active"]:
        raise ValueError(f"Chat is {chat.status}. No more messages allowed.")

    if chat.user_message_count >= chat.max_messages:
        chat.status = CHAT_STATUSES["exhausted"]
        await db.flush()
        raise ValueError(f"Message limit reached ({chat.max_messages} messages for {chat.provider}).")

    now = datetime.now(timezone.utc).isoformat()
    messages = list(chat.messages)
    messages.append({"role": "user", "content": content, "timestamp": now})

    llm = get_llm_provider(chat.provider)
    ai_response = await llm.generate_response(messages)

    messages.append({
        "role": "assistant",
        "content": ai_response,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    chat.messages = messages
    chat.user_message_count = chat.user_message_count + 1

    if chat.user_message_count >= chat.max_messages:
        chat.status = CHAT_STATUSES["exhausted"]

    await db.flush()
    return chat, ai_response


async def get_chat(db: AsyncSession, chat_id: str, session_id: str) -> Chat | None:
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.session_id == session_id)
    )
    return result.scalar_one_or_none()


async def get_session_chats(db: AsyncSession, session_id: str) -> list[Chat]:
    result = await db.execute(
        select(Chat).where(Chat.session_id == session_id).order_by(Chat.created_at)
    )
    return list(result.scalars().all())
