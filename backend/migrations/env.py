"""How Alembic connects to the database and finds the models.

Run from backend/:  alembic upgrade head   ·   alembic revision --autogenerate -m "describe change"
"""

from logging.config import fileConfig
from typing import Any

from alembic import context
from sqlalchemy import DateTime, create_engine, pool

import app.models  # noqa: F401  (registers every table on Base.metadata)
from app.config import get_settings
from app.db import Base, UTCDateTime

config = context.config
if config.config_file_name is not None:
    # Keep the app's loggers working when migrations run inside the app or the tests.
    fileConfig(config.config_file_name, disable_existing_loggers=False)

# Autogenerate compares the database with these tables.
target_metadata = Base.metadata

# Tests pass a temporary database with config.set_main_option("sqlalchemy.url", ...);
# otherwise use DATABASE_URL, the same setting the app uses.
url = config.get_main_option("sqlalchemy.url") or get_settings().database_url

# SQLite cannot ALTER most things in place; "batch" mode copies the table instead.
render_as_batch = url.startswith("sqlite")


def render_item(type_: str, obj: Any, autogen_context: Any) -> str | bool:
    """Write app.db.UTCDateTime as a plain DateTime(timezone=True) in migrations.

    Migrations are history: they must not import app code that may change later.
    The UTC handling lives in Python; in the database the column is an ordinary timestamp.
    """
    if type_ == "type" and isinstance(obj, UTCDateTime):
        return repr(DateTime(timezone=True)).replace("DateTime", "sa.DateTime")
    return False


def run_migrations_offline() -> None:
    """Print the SQL instead of running it (alembic upgrade head --sql)."""
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        render_as_batch=render_as_batch,
        render_item=render_item,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Connect and apply the migrations."""
    connectable = create_engine(url, poolclass=pool.NullPool)
    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=render_as_batch,
            render_item=render_item,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
