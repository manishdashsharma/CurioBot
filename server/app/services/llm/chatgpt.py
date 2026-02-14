from openai import AsyncOpenAI

from app.config import get_settings
from app.constants import PROVIDER_MODELS
from app.services.llm.base import BaseLLMProvider


class ChatGPTProvider(BaseLLMProvider):
    def __init__(self):
        settings = get_settings()
        self.client = AsyncOpenAI(api_key=settings.openai_api_key)
        self.model = PROVIDER_MODELS["chatgpt"]

    async def generate_response(self, messages: list[dict]) -> str:
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": m["role"], "content": m["content"]} for m in messages],
        )
        return response.choices[0].message.content
