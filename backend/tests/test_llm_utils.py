import pytest
from pydantic import ValidationError
from google.api_core.exceptions import GoogleAPICallError
import httpx
from core.llm_utils import _is_retryable_exception

def test_is_retryable_exception():
    assert _is_retryable_exception(ValidationError.from_exception_data("Test", [])) == False
    assert _is_retryable_exception(GoogleAPICallError("Google Error")) == True
    assert _is_retryable_exception(httpx.RequestError("Request failed", request=httpx.Request("GET", "http://test"))) == True
    assert _is_retryable_exception(Exception("Connection lost")) == True
    assert _is_retryable_exception(Exception("Timeout occurred")) == True
    assert _is_retryable_exception(Exception("Error 503")) == True
    assert _is_retryable_exception(ValueError("Invalid value")) == False
