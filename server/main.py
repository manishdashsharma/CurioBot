from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.constants import CHATS_PER_SESSION, PROVIDER_MESSAGE_LIMITS, VALID_PROVIDERS
from app.database import init_db
from app.routers import auth, chat, session
from app.utils.response import success_response


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    description="A friendly AI learning companion for curious kids!",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")
app.include_router(session.router, prefix="/api/v1")


@app.get("/api/v1/consent")
async def get_consent():
    return success_response("Please review CurioBot's terms before continuing.", {
        "platform": "CurioBot",
        "description": "CurioBot is an AI-powered learning companion for children aged 8-14.",
        "terms": {
            "sessions_per_email": 1,
            "chats_per_session": CHATS_PER_SESSION,
            "providers": {
                p: {"max_messages": PROVIDER_MESSAGE_LIMITS[p]} for p in VALID_PROVIDERS
            },
        },
        "data_usage": (
            "Your email is used to create a session. Chat conversations are stored "
            "to maintain history within the session. No data is shared with third parties "
            "beyond the AI providers (OpenAI, Google) used to generate responses."
        ),
        "consent_required": True,
    })


@app.get("/")
async def root():
    return success_response("Welcome to CurioBot! Use /api/v1/consent to get started.")
