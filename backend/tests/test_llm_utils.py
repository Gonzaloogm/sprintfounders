import pytest
from pydantic import ValidationError
from google.genai import errors as genai_errors
import httpx
from core.llm_utils import _is_retryable_exception

def test_is_retryable_exception():
    # Should not retry ValidationError
    class MockModel: pass
    val_err = ValidationError.from_exception_data("mock", [])
    assert _is_retryable_exception(val_err) == False

    # Should retry APIError
    api_err = genai_errors.APIError("test", 500)
    assert _is_retryable_exception(api_err) == True

    # Should retry RequestError
    req = httpx.Request("GET", "http://test")
    req_err = httpx.RequestError("test", request=req)
    assert _is_retryable_exception(req_err) == True

    # Should retry connection/timeout strings
    assert _is_retryable_exception(Exception("connection refused")) == True
    assert _is_retryable_exception(Exception("read timeout")) == True

    # Should not retry other exceptions
    assert _is_retryable_exception(ValueError("invalid arg")) == False
