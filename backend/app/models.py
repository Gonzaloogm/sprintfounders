"""Database tables. T5 adds Analysis; rounds (T10) and usage counters (T12) come later."""

import secrets
from datetime import UTC, datetime, timedelta
from typing import Any, Literal, get_args

from sqlalchemy import JSON, CheckConstraint, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base, UTCDateTime

Locale = Literal["en", "es"]
Stage = Literal["idea", "prototype", "users", "revenue"]
Status = Literal["queued", "analysing", "ready", "failed"]

RETENTION = timedelta(days=90)


def _in(column: str, values: object) -> str:
    """SQL for "column IN (...)" from a Literal type, so Python and the database agree."""
    allowed = ", ".join(f"'{value}'" for value in get_args(values))
    return f"{column} IN ({allowed})"


def utcnow() -> datetime:
    return datetime.now(UTC)


def new_public_id() -> str:
    """22 URL-safe characters (128 random bits): the id used in share links."""
    return secrets.token_urlsafe(16)


class Analysis(Base):
    __tablename__ = "analyses"
    __table_args__ = (
        CheckConstraint(_in("locale", Locale), name="ck_analyses_locale"),
        CheckConstraint(_in("stage", Stage), name="ck_analyses_stage"),
        CheckConstraint(_in("status", Status), name="ck_analyses_status"),
    )

    # Internal key for relations. Never shown in a URL: public_id is.
    id: Mapped[int] = mapped_column(primary_key=True)
    public_id: Mapped[str] = mapped_column(
        String(22), unique=True, index=True, default=new_public_id
    )
    locale: Mapped[str] = mapped_column(String(2))

    idea: Mapped[str] = mapped_column(Text)
    customer: Mapped[str | None] = mapped_column(String(200))
    market: Mapped[str | None] = mapped_column(String(100))
    stage: Mapped[str | None] = mapped_column(String(16))

    status: Mapped[str] = mapped_column(String(16), default="queued")
    # A message safe to show to users (AgentError's text), never a stack trace.
    error: Mapped[str | None] = mapped_column(String(500))
    # The IdeaAnalysis as JSON, validated with Pydantic before it is saved.
    result: Mapped[dict[str, Any] | None] = mapped_column(JSON)

    created_at: Mapped[datetime] = mapped_column(UTCDateTime(), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(UTCDateTime(), default=utcnow, onupdate=utcnow)
    expires_at: Mapped[datetime] = mapped_column(
        UTCDateTime(), index=True, default=lambda: utcnow() + RETENTION
    )
