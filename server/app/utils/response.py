from typing import Any


def api_response(success: bool, message: str, data: Any = None) -> dict:
    return {
        "success": success,
        "message": message,
        "data": data,
    }


def success_response(message: str, data: Any = None) -> dict:
    return api_response(True, message, data)


def error_response(message: str, data: Any = None) -> dict:
    return api_response(False, message, data)
