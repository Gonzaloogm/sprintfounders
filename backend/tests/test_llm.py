"""Tests for app.llm. Gemini is never called: _call_gemini is replaced by a fake."""

import time
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import httpx2
import pytest
from google.genai import errors
from pydantic import BaseModel

from app import llm
from app.config import get_settings


class City(BaseModel):
    name: str
    population_millions: float


VALID = '{"name": "Madrid", "population_millions": 3.4}'


def api_error(code: int, retry_delay: str | None = None) -> errors.APIError:
    details = [{"@type": "type.googleapis.com/google.rpc.RetryInfo", "retryDelay": retry_delay}]
    body = {"error": {"code": code, "message": "x", "status": "X"}}
    if retry_delay:
        body["error"]["details"] = details
    cls = errors.ClientError if code < 500 else errors.ServerError
    return cls(code, body)


@pytest.fixture(autouse=True)
def live_settings(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    """Run every test in live mode with fresh settings, and never really sleep."""
    monkeypatch.setenv("AI_MODE", "live")
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    get_settings.cache_clear()
    llm._client.cache_clear()
    yield
    get_settings.cache_clear()
    llm._client.cache_clear()


@pytest.fixture
def sleeps(monkeypatch: pytest.MonkeyPatch) -> list[float]:
    calls: list[float] = []
    monkeypatch.setattr(time, "sleep", calls.append)
    return calls


def fake_gemini(monkeypatch: pytest.MonkeyPatch, *outcomes: str | Exception) -> list[Any]:
    """Make _call_gemini return or raise each outcome in turn; return the list of calls."""
    calls: list[Any] = []
    queue = list(outcomes)

    def fake(prompt: str, schema: type[BaseModel]) -> str:
        calls.append((prompt, schema))
        outcome = queue.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    monkeypatch.setattr(llm, "_call_gemini", fake)
    return calls


def test_returns_validated_object(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = fake_gemini(monkeypatch, VALID)

    result = llm.generate_structured("capital of Spain?", City)

    assert result == City(name="Madrid", population_millions=3.4)
    assert calls == [("capital of Spain?", City)]


def test_invalid_output_is_retried_once(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = fake_gemini(monkeypatch, '{"name": "Madrid"}', VALID)

    assert llm.generate_structured("p", City).name == "Madrid"
    assert len(calls) == 2


def test_invalid_output_twice_raises(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = fake_gemini(monkeypatch, "not json", "")

    with pytest.raises(llm.AgentError, match="unexpected format"):
        llm.generate_structured("p", City)
    assert len(calls) == 2


@pytest.mark.parametrize(
    "error",
    [api_error(503), api_error(500), api_error(429), httpx2.ConnectError("down")],
    ids=["503", "500", "429", "network"],
)
def test_retryable_error_then_success(
    monkeypatch: pytest.MonkeyPatch, sleeps: list[float], error: Exception
) -> None:
    calls = fake_gemini(monkeypatch, error, VALID)

    assert llm.generate_structured("p", City).name == "Madrid"
    assert len(calls) == 2
    assert sleeps == [1.0]


def test_backoff_grows_and_gives_up(monkeypatch: pytest.MonkeyPatch, sleeps: list[float]) -> None:
    calls = fake_gemini(monkeypatch, api_error(503), api_error(503), api_error(503))

    with pytest.raises(llm.AgentError, match="having problems"):
        llm.generate_structured("p", City)
    assert len(calls) == 3  # llm_max_attempts
    assert sleeps == [1.0, 2.0]


def test_429_waits_as_long_as_gemini_asks(
    monkeypatch: pytest.MonkeyPatch, sleeps: list[float]
) -> None:
    fake_gemini(monkeypatch, api_error(429, retry_delay="7s"), VALID)

    llm.generate_structured("p", City)
    assert sleeps == [7.0]


def test_429_with_long_wait_fails_at_once(
    monkeypatch: pytest.MonkeyPatch, sleeps: list[float]
) -> None:
    calls = fake_gemini(monkeypatch, api_error(429, retry_delay="3600s"))

    with pytest.raises(llm.AgentError, match="quota"):
        llm.generate_structured("p", City)
    assert len(calls) == 1
    assert sleeps == []


@pytest.mark.parametrize(
    ("code", "message"),
    [(400, "rejected"), (401, "not configured"), (403, "not configured"), (404, "rejected")],
)
def test_non_retryable_error_fails_at_once(
    monkeypatch: pytest.MonkeyPatch, sleeps: list[float], code: int, message: str
) -> None:
    calls = fake_gemini(monkeypatch, api_error(code))

    with pytest.raises(llm.AgentError, match=message):
        llm.generate_structured("p", City)
    assert len(calls) == 1
    assert sleeps == []


@pytest.mark.parametrize("key", ["", None], ids=["empty", "missing"])
def test_live_mode_without_key_raises(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path, key: str | None
) -> None:
    # .env is looked up in the current folder; an empty folder hides any real key in backend/.env.
    monkeypatch.chdir(tmp_path)
    if key is None:
        monkeypatch.delenv("GEMINI_API_KEY")
    else:
        monkeypatch.setenv("GEMINI_API_KEY", key)
    get_settings.cache_clear()

    with pytest.raises(llm.AgentError, match="not configured"):
        llm._client()


class TestMockMode:
    @pytest.fixture(autouse=True)
    def mock_mode(self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
        monkeypatch.setenv("AI_MODE", "mock")
        monkeypatch.setattr(llm, "MOCKS_DIR", tmp_path)
        get_settings.cache_clear()

    def test_reads_the_mock_file_and_never_calls_gemini(
        self, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
    ) -> None:
        (tmp_path / "City.json").write_text(VALID, encoding="utf-8")
        calls = fake_gemini(monkeypatch)

        assert llm.generate_structured("p", City).name == "Madrid"
        assert calls == []

    def test_missing_mock_file_raises(self) -> None:
        with pytest.raises(llm.AgentError, match="No mock answer for City"):
            llm.generate_structured("p", City)

    def test_variant_reads_its_own_file(self, tmp_path: Path) -> None:
        (tmp_path / "City.json").write_text(VALID, encoding="utf-8")
        (tmp_path / "City.es.json").write_text(VALID.replace("Madrid", "Sevilla"), encoding="utf-8")

        assert llm.generate_structured("p", City, mock_variant="es").name == "Sevilla"
        assert llm.generate_structured("p", City).name == "Madrid"


def test_retry_log_says_why(
    monkeypatch: pytest.MonkeyPatch, sleeps: list[float], caplog: pytest.LogCaptureFixture
) -> None:
    fake_gemini(monkeypatch, api_error(503), VALID)

    llm.generate_structured("p", City)
    assert "HTTP 503" in caplog.text
