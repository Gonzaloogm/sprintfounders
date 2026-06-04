import functools
import inspect
from typing import Any, Callable
from fastapi import HTTPException

class AgentOutputError(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=422, detail=detail)

def validate_agent_output(expected_keys: list[str]):
    """
    Decorator to validate that an agent's output is not an empty shell
    and contains the minimum expected keys. Raises AgentOutputError (422) if invalid.
    """
    def decorator(func: Callable):
        def _validate(result: Any):
            # Convert pydantic models to dict if needed
            if hasattr(result, "model_dump"):
                data = result.model_dump(by_alias=True)
            elif isinstance(result, dict):
                data = result
            else:
                data = {}

            if not data:
                raise AgentOutputError("Agent output is null or empty.")

            missing_keys = [k for k in expected_keys if k not in data or data[k] is None]
            if missing_keys:
                raise AgentOutputError(f"Agent output missing expected keys: {', '.join(missing_keys)}")
            
        if inspect.iscoroutinefunction(func):
            @functools.wraps(func)
            async def async_wrapper(*args, **kwargs):
                result = await func(*args, **kwargs)
                _validate(result)
                return result
            return async_wrapper
        else:
            @functools.wraps(func)
            def sync_wrapper(*args, **kwargs):
                result = func(*args, **kwargs)
                _validate(result)
                return result
            return sync_wrapper

    return decorator
