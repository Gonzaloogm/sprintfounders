"""Read and write analyses. Routers and jobs call these functions instead of writing queries.

Each function takes the session as its first argument and commits its own change, so a caller never
leaves a half-written analysis behind.
"""

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Analysis, Locale, Stage

MAX_ERROR_LENGTH = 500


def create_analysis(
    session: Session,
    *,
    locale: Locale,
    idea: str,
    customer: str | None = None,
    market: str | None = None,
    stage: Stage | None = None,
) -> Analysis:
    """Store a new analysis in the "queued" state and return it with its public id."""
    analysis = Analysis(locale=locale, idea=idea, customer=customer, market=market, stage=stage)
    session.add(analysis)
    session.commit()
    return analysis


def get_analysis(session: Session, public_id: str) -> Analysis | None:
    """The analysis behind a share link, or None if it does not exist (or was deleted)."""
    return session.scalars(select(Analysis).where(Analysis.public_id == public_id)).one_or_none()


def mark_analysing(session: Session, analysis: Analysis) -> None:
    """The job has started."""
    analysis.status = "analysing"
    analysis.error = None
    session.commit()


def mark_ready(session: Session, analysis: Analysis, result: dict[str, Any]) -> None:
    """The job finished; ``result`` is the validated IdeaAnalysis as a dict."""
    analysis.status = "ready"
    analysis.result = result
    analysis.error = None
    session.commit()


def mark_failed(session: Session, analysis: Analysis, error: str) -> None:
    """The job failed; ``error`` is a message safe to show to users (an AgentError's text)."""
    analysis.status = "failed"
    analysis.error = error[:MAX_ERROR_LENGTH]
    session.commit()


def fail_unfinished(session: Session, error: str) -> int:
    """Mark every queued or analysing analysis as failed; return how many there were.

    Called at startup: a job that was running when the server stopped will never finish, and
    without this its analysis would show "analysing" forever.
    """
    unfinished = session.scalars(
        select(Analysis).where(Analysis.status.in_(["queued", "analysing"]))
    ).all()
    for analysis in unfinished:
        analysis.status = "failed"
        analysis.error = error[:MAX_ERROR_LENGTH]
    session.commit()
    return len(unfinished)
