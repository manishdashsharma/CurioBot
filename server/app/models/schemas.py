from pydantic import BaseModel, EmailStr
from typing import Literal


class RegisterRequest(BaseModel):
    email: EmailStr
    consent_accepted: bool


class StartChatRequest(BaseModel):
    session_id: str
    provider: Literal["chatgpt", "gemini"]
    topic: str
    initial_message: str | None = None


class SendMessageRequest(BaseModel):
    session_id: str
    content: str


class ChatMessage(BaseModel):
    role: str
    content: str
    timestamp: str


class ChatSummary(BaseModel):
    chat_id: str
    provider: str
    topic: str
    status: str
    user_message_count: int
    max_messages: int
    created_at: str


class SessionStatus(BaseModel):
    session_id: str
    email: str
    total_chats: int
    remaining_chats: int
    chats: list[ChatSummary]


class ApiResponse(BaseModel):
    success: bool
    message: str
    data: dict | list | None = None
