import pytest
from unittest.mock import patch

from core.database import create_resilient_engine

def test_create_resilient_engine_primary_success():
    with patch("core.database.settings") as mock_settings:
        mock_settings.async_database_url = "postgresql+asyncpg://user:pass@localhost/db"
        with patch("core.database.create_async_engine") as mock_create_engine:
            mock_create_engine.return_value = "mock_engine"
            engine = create_resilient_engine()
            assert engine == "mock_engine"
            mock_create_engine.assert_called_once_with(
                "postgresql+asyncpg://user:pass@localhost/db",
                echo=False,
                future=True,
                pool_pre_ping=True,
                pool_size=10,
                max_overflow=20,
                pool_recycle=1800,
            )

def test_create_resilient_engine_fallback_sqlite_in_url():
    with patch("core.database.settings") as mock_settings:
        mock_settings.async_database_url = "sqlite+aiosqlite:///primary.db"
        with patch("core.database.create_async_engine") as mock_create_engine:
            mock_create_engine.return_value = "mock_sqlite_engine"
            engine = create_resilient_engine()
            assert engine == "mock_sqlite_engine"
            mock_create_engine.assert_called_once_with("sqlite+aiosqlite:///primary.db", echo=True, connect_args={"check_same_thread": False})

def test_create_resilient_engine_primary_exception():
    with patch("core.database.settings") as mock_settings:
        mock_settings.async_database_url = "postgresql+asyncpg://user:pass@localhost/db"
        mock_settings.SQLITE_URL = "sqlite+aiosqlite:///fallback.db"
        with patch("core.database.create_async_engine") as mock_create_engine:
            # Make the first call fail, second call succeed
            mock_create_engine.side_effect = [Exception("Test Exception"), "mock_fallback_engine"]
            engine = create_resilient_engine()
            assert engine == "mock_fallback_engine"
            assert mock_create_engine.call_count == 2
            mock_create_engine.assert_any_call(
                "postgresql+asyncpg://user:pass@localhost/db",
                echo=False,
                future=True,
                pool_pre_ping=True,
                pool_size=10,
                max_overflow=20,
                pool_recycle=1800,
            )
            mock_create_engine.assert_any_call("sqlite+aiosqlite:///fallback.db", echo=True, connect_args={"check_same_thread": False})
