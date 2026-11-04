import unittest
from unittest.mock import patch, MagicMock
import sys

# Mock pydantic-settings before importing Settings
with patch.dict(sys.modules, {
    'pydantic_settings': MagicMock(),
    'pydantic': MagicMock()
}):
    # We need to define what BaseSettings is so the class definition doesn't fail
    import pydantic_settings
    class MockBaseSettings:
        def __init__(self, **kwargs):
            for k, v in kwargs.items():
                setattr(self, k, v)
    pydantic_settings.BaseSettings = MockBaseSettings

    from core.config import Settings

class TestConfigSecurity(unittest.TestCase):
    def test_async_database_url_fallback(self):
        """
        Verify that async_database_url correctly falls back to SQLite
        when DATABASE_URL is empty or contains placeholders.
        """
        s = Settings()
        s.SQLITE_URL = "sqlite+aiosqlite:///./test.db"

        # 1. Test empty string (the new secure default)
        s.DATABASE_URL = ""
        self.assertEqual(s.async_database_url, s.SQLITE_URL)

        # 2. Test placeholders (existing logic)
        s.DATABASE_URL = "postgresql://postgres.[tu-id]:[YOUR-PASSWORD]@localhost:5432/db"
        self.assertEqual(s.async_database_url, s.SQLITE_URL)

        # 3. Test valid URL transformation
        s.DATABASE_URL = "postgresql://user:pass@localhost:5432/db"
        self.assertEqual(s.async_database_url, "postgresql+asyncpg://user:pass@localhost:5432/db")

if __name__ == "__main__":
    unittest.main()
