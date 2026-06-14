import logging
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception
from pydantic import ValidationError
from google.genai.errors import APIError
import httpx

logger = logging.getLogger('uvicorn.error')

def _is_retryable_exception(e: Exception) -> bool:
    """
    Determine if the exception should trigger a retry.
    Do NOT retry on Pydantic ValidationErrors.
    Retry on Google API errors, httpx request errors.
    """
    if isinstance(e, ValidationError):
        logger.error(f"Validation error occurred, not retrying: {e}")
        return False

    if isinstance(e, (APIError, httpx.RequestError)):
        logger.warning(f"Retryable LLM error occurred: {type(e).__name__} - {e}")
        return True

    if "connection" in str(e).lower() or "timeout" in str(e).lower() or "503" in str(e):
        logger.warning(f"Potentially retryable network error: {type(e).__name__} - {e}")
        return True

    logger.error(f"Non-retryable LLM error: {type(e).__name__} - {e}")
    return False

llm_retry = retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=2, min=2, max=5),
    retry=retry_if_exception(_is_retryable_exception),
    reraise=True
)

@llm_retry
async def generate_content_with_retry(client, model, contents, config=None):
    """
    Wrapper around client.aio.models.generate_content to apply retry logic.
    """
    return await client.aio.models.generate_content(
        model=model,
        contents=contents,
        config=config
    )
