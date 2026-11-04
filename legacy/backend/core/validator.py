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
            if hasattr(result, "model_dump"):
                data = result.model_dump(by_alias=True)
                data_no_alias = result.model_dump(by_alias=False)
            elif isinstance(result, dict):
                data = result
                data_no_alias = result
            else:
                data = {}
                data_no_alias = {}

            if not data:
                raise AgentOutputError("Agent output is null or empty.")

            missing_keys = [
                k for k in expected_keys 
                if (k not in data or data[k] is None) and (k not in data_no_alias or data_no_alias[k] is None)
            ]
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
