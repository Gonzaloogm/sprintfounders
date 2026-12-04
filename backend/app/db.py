"""Database engine, sessions and the declarative base shared by every model."""

from collections.abc import Iterator
from datetime import UTC, datetime
from typing import Annotated, Any

from fastapi import Depends
from sqlalchemy import DateTime, Dialect, Engine, TypeDecorator, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    """Parent class of every table; Alembic reads Base.metadata to know the schema."""


class UTCDateTime(TypeDecorator[datetime]):
    """A timestamp that is always UTC and always timezone-aware.

    Postgres keeps the time zone, but SQLite drops it and hands back naive datetimes, which then
    cannot be compared with aware ones. This type stores UTC and marks values as UTC when read.
    """

    impl = DateTime(timezone=True)
    cache_ok = True

    def process_bind_param(self, value: datetime | None, dialect: Dialect) -> datetime | None:
        if value is None:
            return None
        if value.tzinfo is None:
            raise ValueError("naive datetime: use datetime.now(UTC)")
        return value.astimezone(UTC)

    def process_result_value(self, value: datetime | None, dialect: Dialect) -> datetime | None:
        if value is None:
            return None
        return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)


def make_engine(url: str) -> Engine:
    """Create an engine. SQLite needs two tweaks; Postgres needs none."""
    if not url.startswith("sqlite"):
        return create_engine(url, pool_pre_ping=True)

    # FastAPI may use a session from a different thread than the one that opened it.
    engine = create_engine(url, connect_args={"check_same_thread": False})

    @event.listens_for(engine, "connect")
    def _enable_foreign_keys(dbapi_connection: Any, _: Any) -> None:
        # SQLite ignores foreign keys (and ON DELETE CASCADE) unless asked on every connection.
        dbapi_connection.execute("PRAGMA foreign_keys=ON")

    return engine


engine = make_engine(get_settings().database_url)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


def get_session_factory() -> sessionmaker[Session]:
    """Where sessions come from. Tests replace this one dependency to use a temporary database.

    Background jobs get the factory, not a session: the request's session is closed by the time
    the job runs, so each job opens its own.
    """
    return SessionLocal


def get_session(
    factory: Annotated[sessionmaker[Session], Depends(get_session_factory)],
) -> Iterator[Session]:
    """One session per request, closed when the response is sent."""
    with factory() as session:
        yield session
