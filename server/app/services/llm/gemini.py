from google import genai

from app.config import get_settings
from app.constants import PROVIDER_MODELS
from app.services.llm.base import BaseLLMProvider


class GeminiProvider(BaseLLMProvider):
    def __init__(self):
        settings = get_settings()
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self.model = PROVIDER_MODELS["gemini"]

    async def generate_response(self, messages: list[dict]) -> str:
        system_instruction = None
        contents = []
        for m in messages:
            if m["role"] == "system":
                system_instruction = m["content"]
            else:
                role = "user" if m["role"] == "user" else "model"
                contents.append(genai.types.Content(
                    role=role,
                    parts=[genai.types.Part(text=m["content"])],
                ))

        response = await self.client.aio.models.generate_content(
            model=self.model,
            contents=contents,
            config=genai.types.GenerateContentConfig(
                system_instruction=system_instruction,
            ),
        )
        return response.text
