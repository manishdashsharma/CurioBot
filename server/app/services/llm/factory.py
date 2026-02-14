from app.services.llm.base import BaseLLMProvider
from app.services.llm.chatgpt import ChatGPTProvider
from app.services.llm.gemini import GeminiProvider


def get_llm_provider(provider: str) -> BaseLLMProvider:
    providers = {
        "chatgpt": ChatGPTProvider,
        "gemini": GeminiProvider,
    }
    if provider not in providers:
        raise ValueError(f"Unknown provider: {provider}")
    return providers[provider]()
