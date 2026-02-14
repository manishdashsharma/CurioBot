from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    openai_api_key: str = ""
    gemini_api_key: str = ""
    app_name: str = "CurioBot"
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5434/curiobot"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
