# 0006. SQLite locally, Postgres in production

Status: accepted · 2026-12-02

## Context
Data is relational (an analysis has rounds). Local setup should need nothing installed. Production hosting
must be free and survive restarts.

## Decision
SQLAlchemy 2 with Alembic migrations. SQLite file locally and in tests; a free Postgres database (Supabase
or Neon) in production.

## Alternatives considered
- **SQLite in production:** many free hosts have no persistent disk.
- **Browser storage only:** no shareable links.

## Consequences
- The same models and migrations run on both databases; SQL features specific to one engine are avoided.
- The production database is chosen with the hosting, in the publish stage.
