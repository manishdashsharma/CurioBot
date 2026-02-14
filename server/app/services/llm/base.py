from abc import ABC, abstractmethod


class BaseLLMProvider(ABC):
    @abstractmethod
    async def generate_response(self, messages: list[dict]) -> str:
        pass
