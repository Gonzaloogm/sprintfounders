"""The only module that talks to Gemini.

Agents call ``generate_structured(prompt, schema)`` and get back either a validated Pydantic
object or an ``AgentError``. Retries, timeouts, mock mode and validation all live here, so tests
replace one function and switching model or provider touches one file.
"""

import logging
import re
import time
from functools import lru_cache
from pathlib import Path

import httpx2
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, ValidationError

from app.config import get_settings

logger = logging.getLogger(__name__)

# Errors worth retrying: rate limit (429) and server-side failures (5xx).
# Anything else (400 bad request, 401/403 bad key, 404 unknown model) fails the same way every
# time, so retrying would only burn quota.
RETRYABLE_STATUS = frozenset({429, 500, 502, 503, 504})

# How many times we ask again when the answer does not match the schema.
VALIDATION_ATTEMPTS = 2

MOCKS_DIR = Path(__file__).parent / "mocks"


class AgentError(Exception):
    """The AI could not produce a valid answer. The message is safe to show to users."""


def generate_structured[T: BaseModel](
    prompt: str, schema: type[T], *, mock_variant: str | None = None
) -> T:
    """Ask the model for JSON matching ``schema`` and return it as a validated object.

    ``mock_variant`` only matters with AI_MODE=mock: "es" reads <Schema>.es.json, so each language
    gets a mock answer written in that language.
    """
    if get_settings().ai_mode == "mock":
        return _load_mock(schema, mock_variant)

    for attempt in range(1, VALIDATION_ATTEMPTS + 1):
        text = _call_with_retries(prompt, schema)
        try:
            return schema.model_validate_json(text)
        except ValidationError:
            # Never log the text itself: it may contain the user's idea.
            logger.warning(
                "Gemini output did not match %s (attempt %d/%d)",
                schema.__name__,
                attempt,
                VALIDATION_ATTEMPTS,
            )
    raise AgentError("The AI returned an answer in an unexpected format. Please try again.")


def _call_with_retries(prompt: str, schema: type[BaseModel]) -> str:
    """Call Gemini, retrying only errors that may succeed next time."""
    settings = get_settings()
    last_status: int | None = None

    for attempt in range(1, settings.llm_max_attempts + 1):
        try:
            return _call_gemini(prompt, schema)
        except errors.APIError as exc:
            if exc.code not in RETRYABLE_STATUS:
                logger.error("Gemini rejected the request: HTTP %s %s", exc.code, exc.status)
                raise AgentError(_message_for_status(exc.code)) from exc
            last_status = exc.code
            reason = f"HTTP {exc.code} {exc.status}"
            delay = _retry_delay(exc, attempt)
        except httpx2.TransportError as exc:
            # Network trouble: timeout, connection refused, connection dropped.
            last_status = None
            reason = f"network error {type(exc).__name__}"
            delay = _backoff(attempt)

        if attempt == settings.llm_max_attempts:
            logger.warning("Gemini failed after %d attempts (%s)", attempt, reason)
            break
        if delay > settings.llm_max_retry_wait_seconds:
            logger.warning("Gemini asked to wait %.0fs (%s); giving up instead", delay, reason)
            break
        logger.warning(
            "Gemini call failed (%s); retrying in %.1fs (attempt %d/%d)",
            reason,
            delay,
            attempt,
            settings.llm_max_attempts,
        )
        time.sleep(delay)

    raise AgentError(_message_for_status(last_status))


def _call_gemini(prompt: str, schema: type[BaseModel]) -> str:
    """One raw request. Tests replace this function, so nothing else needs the network."""
    response = _client().models.generate_content(
        model=get_settings().gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=schema,
        ),
    )
    # A blocked or empty answer has no text; an empty string fails validation like bad JSON.
    return response.text or ""


@lru_cache(maxsize=1)
def _client() -> genai.Client:
    """Create the SDK client once. The SDK's own retries stay off: ours are above."""
    settings = get_settings()
    key = settings.gemini_api_key
    if key is None or not key.get_secret_value():
        logger.error("AI_MODE=live but GEMINI_API_KEY is not set")
        raise AgentError("The AI service is not configured.")
    return genai.Client(
        api_key=key.get_secret_value(),
        http_options=types.HttpOptions(timeout=int(settings.llm_timeout_seconds * 1000)),
    )


def _backoff(attempt: int) -> float:
    """Exponential backoff: 1 s, 2 s, 4 s..."""
    return float(2 ** (attempt - 1))


def _retry_delay(exc: errors.APIError, attempt: int) -> float:
    """Use the wait Gemini suggests in a 429 (RetryInfo.retryDelay, e.g. "17s") when present."""
    body = exc.details if isinstance(exc.details, dict) else {}
    details = body.get("error", {}).get("details", [])
    for detail in details:
        if isinstance(detail, dict) and detail.get("@type", "").endswith("RetryInfo"):
            match = re.fullmatch(r"(\d+(?:\.\d+)?)s", str(detail.get("retryDelay", "")))
            if match:
                return float(match.group(1))
    return _backoff(attempt)


def _message_for_status(status: int | None) -> str:
    if status == 429:
        return "The AI service is busy or today's free quota is used up. Please try again later."
    if status in (401, 403):
        return "The AI service is not configured correctly."
    if status is None:
        return "Could not reach the AI service. Please try again."
    if status >= 500:
        return "The AI service is having problems. Please try again in a few minutes."
    return "The AI service rejected the request."


def _load_mock[T: BaseModel](schema: type[T], variant: str | None) -> T:
    """Mock mode: read app/mocks/<Schema>[.<variant>].json and validate it like a real answer."""
    name = f"{schema.__name__}.{variant}" if variant else schema.__name__
    path = MOCKS_DIR / f"{name}.json"
    if not path.exists():
        raise AgentError(f"No mock answer for {schema.__name__} (expected app/mocks/{path.name}).")
    return schema.model_validate_json(path.read_text(encoding="utf-8"))
