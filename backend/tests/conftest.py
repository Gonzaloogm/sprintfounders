"""Fixtures shared by every test file. pytest finds this file by name; no import needed."""

from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy.orm import Session, sessionmaker

from app.db import make_engine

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
def session_factory(db_url: str) -> Iterator[sessionmaker[Session]]:
    """Opens sessions on the temporary database (what the app gets from get_session_factory)."""
    engine = make_engine(db_url)
    yield sessionmaker(bind=engine, expire_on_commit=False)
    engine.dispose()


@pytest.fixture
def session(session_factory: sessionmaker[Session]) -> Iterator[Session]:
    with session_factory() as session:
        yield session
