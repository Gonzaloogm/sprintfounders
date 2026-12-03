"""Database tests. Each test gets a fresh SQLite file built by running the real migrations."""

from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, sessionmaker

from app import repository
from app.db import make_engine
from app.models import RETENTION, Analysis

BACKEND = Path(__file__).resolve().parents[1]


@pytest.fixture
def db_url(tmp_path: Path) -> str:
    """A migrated, empty database in a temporary folder."""
    url = f"sqlite:///{tmp_path / 'test.db'}"
    config = Config(BACKEND / "alembic.ini", toml_file=BACKEND / "pyproject.toml")
    config.set_main_option("sqlalchemy.url", url)
    command.upgrade(config, "head")
    return url


@pytest.fixture
def session(db_url: str) -> Iterator[Session]:
    engine = make_engine(db_url)
    with sessionmaker(bind=engine, expire_on_commit=False)() as session:
        yield session
    engine.dispose()


def test_migration_creates_the_analyses_table(db_url: str) -> None:
    engine = make_engine(db_url)
    inspector = inspect(engine)

    assert "analyses" in inspector.get_table_names()
    columns = {column["name"] for column in inspector.get_columns("analyses")}
    assert {"public_id", "locale", "idea", "status", "result", "expires_at"} <= columns
    engine.dispose()


def test_create_analysis_sets_defaults(session: Session) -> None:
    before = datetime.now(UTC)

    analysis = repository.create_analysis(session, locale="es", idea="Una idea de prueba")

    assert analysis.id is not None
    assert len(analysis.public_id) == 22
    assert analysis.status == "queued"
    assert analysis.result is None and analysis.error is None
    assert analysis.created_at >= before
    assert analysis.expires_at - analysis.created_at == pytest.approx(
        RETENTION, abs=timedelta(seconds=1)
    )


def test_public_ids_are_unique_and_unguessable(session: Session) -> None:
    ids = {
        repository.create_analysis(session, locale="en", idea=f"Idea {n}").public_id
        for n in range(20)
    }

    assert len(ids) == 20


def test_get_analysis_by_public_id(session: Session) -> None:
    created = repository.create_analysis(
        session, locale="en", idea="An idea", customer="Students", market="Spain", stage="prototype"
    )
    session.expunge_all()  # forget the cached object: read it back from the database

    found = repository.get_analysis(session, created.public_id)

    assert found is not None
    assert (found.idea, found.customer, found.market, found.stage) == (
        "An idea",
        "Students",
        "Spain",
        "prototype",
    )


def test_get_unknown_analysis_returns_none(session: Session) -> None:
    assert repository.get_analysis(session, "does-not-exist") is None


def test_status_goes_queued_analysing_ready(session: Session) -> None:
    analysis = repository.create_analysis(session, locale="en", idea="An idea")

    repository.mark_analysing(session, analysis)
    assert analysis.status == "analysing"

    repository.mark_ready(session, analysis, {"summary": "ok", "assumptions": []})
    session.expunge_all()
    stored = repository.get_analysis(session, analysis.public_id)
    assert stored is not None
    assert stored.status == "ready"
    assert stored.result == {"summary": "ok", "assumptions": []}


def test_mark_failed_keeps_a_short_message(session: Session) -> None:
    analysis = repository.create_analysis(session, locale="en", idea="An idea")

    repository.mark_failed(session, analysis, "x" * 2000)

    assert analysis.status == "failed"
    assert analysis.error is not None and len(analysis.error) == repository.MAX_ERROR_LENGTH


def test_dates_come_back_as_utc(session: Session) -> None:
    created = repository.create_analysis(session, locale="en", idea="An idea")
    session.expunge_all()

    stored = repository.get_analysis(session, created.public_id)

    assert stored is not None
    # SQLite forgets the time zone; UTCDateTime puts it back.
    assert stored.created_at.tzinfo is UTC


@pytest.mark.parametrize(
    "field",
    [{"locale": "fr"}, {"stage": "series-b"}, {"status": "done"}],
    ids=["locale", "stage", "status"],
)
def test_database_rejects_values_outside_the_lists(session: Session, field: dict[str, str]) -> None:
    values = {"locale": "en", "idea": "An idea"} | field
    session.add(Analysis(**values))

    with pytest.raises(IntegrityError, match="CHECK constraint failed"):
        session.commit()
