"""Settings read from environment variables (and from backend/.env in development)."""

from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "test", "production"] = "development"

    # SQLite file in backend/ for development; a Postgres URL in production
    # (postgresql+psycopg://user:password@host/db).
    database_url: str = "sqlite:///./sprintfounders.db"

    # "mock" answers from files in app/mocks/ and never calls Gemini: no key, no quota.
    # Safe by default; set AI_MODE=live to use the real API.
    ai_mode: Literal["mock", "live"] = "mock"
    # SecretStr prints as '**********', so the key never ends up in logs by accident.
    gemini_api_key: SecretStr | None = None
    gemini_model: str = "gemini-3.5-flash-lite"
    llm_timeout_seconds: float = 60
    llm_max_attempts: int = 3
    # Wait at most this long when Gemini says "retry in N seconds"; a longer wait usually
    # means the daily quota is gone, so we fail at once instead of hanging the job.
    llm_max_retry_wait_seconds: float = 20


@lru_cache
def get_settings() -> Settings:
    """Read the settings once and reuse them."""
    return Settings()
