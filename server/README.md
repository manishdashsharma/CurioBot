# CurioBot — Backend

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI |
| Language | Python 3.10+ |
| Database | PostgreSQL 17 (via Docker) |
| ORM | SQLAlchemy (async) |
| DB Driver | asyncpg |
| Validation | Pydantic v2 |
| LLM Providers | OpenAI (`gpt-4o-mini`), Google Gemini (`gemini-2.0-flash`) |
| Package Manager | uv |

## Project Structure

```
server/
├── main.py                        # FastAPI app entry point
├── app/
│   ├── config.py                  # Settings loaded from .env
│   ├── constants.py               # Limits, provider configs, system prompt
│   ├── database.py                # SQLAlchemy async engine & session
│   ├── models/
│   │   ├── db_models.py           # User, Session, Chat ORM models
│   │   └── schemas.py             # Pydantic request/response schemas
│   ├── routers/
│   │   ├── auth.py                # POST /auth/register
│   │   ├── chat.py                # POST /chat/start, message, GET history
│   │   └── session.py             # GET /session/{id}/status
│   ├── services/
│   │   ├── user_service.py        # User & session management
│   │   ├── chat_service.py        # Chat lifecycle & message limits
│   │   └── llm/
│   │       ├── base.py            # Abstract LLM provider
│   │       ├── chatgpt.py         # OpenAI implementation
│   │       ├── gemini.py          # Google Gemini implementation
│   │       └── factory.py         # Provider factory
│   └── utils/
│       └── response.py            # Standardized API response builder
```

## Prerequisites

- Python 3.10+
- [uv](https://docs.astral.sh/uv/) (package manager)
- Docker & Docker Compose

## Getting Started

### 1. Start the database

From the project root (one level above `server/`):

```bash
docker compose up -d
```

This starts PostgreSQL on port **5434**.

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```
OPENAI_API_KEY=sk-your-actual-key
GEMINI_API_KEY=your-actual-key
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5434/curiobot
```

### 3. Install dependencies

```bash
uv sync
```

### 4. Run the server

```bash
uv run uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`. Database tables are created automatically on startup.

### 5. Explore the API docs

Open `http://localhost:8000/docs` for the interactive Swagger UI.

## API Endpoints

All responses follow the format: `{"success": bool, "message": str, "data": object}`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/consent` | Platform terms, limits, and data usage info |
| `POST` | `/api/v1/auth/register` | Register with email or login if already exists |
| `POST` | `/api/v1/chat/start` | Start a new chat with a chosen AI provider and topic |
| `POST` | `/api/v1/chat/{chat_id}/message` | Send a message and get an AI response |
| `GET` | `/api/v1/chat/{chat_id}/history` | Retrieve full chat history |
| `GET` | `/api/v1/session/{session_id}/status` | Session overview with all chat summaries |

## Usage Limits

| Resource | Limit |
|---|---|
| Sessions per email | 1 |
| Chats per session | 5 |
| Messages per ChatGPT chat | 5 |
| Messages per Gemini chat | 20 |

## Architecture

- **Factory pattern** for LLM providers — easy to add new providers by extending `BaseLLMProvider` and registering in `factory.py`
- **Async all the way** — FastAPI + SQLAlchemy async + asyncpg for non-blocking I/O
- **Auto-migration** — tables are created via `Base.metadata.create_all` on app startup
- **Standardized responses** — every endpoint returns a consistent `success/message/data` structure
