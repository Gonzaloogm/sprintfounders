"""Background jobs. Each one opens its own session and always leaves the analysis finished.

A job never raises: whatever happens, the analysis ends "ready" or "failed", so the frontend's
polling always stops.
"""

import logging
from typing import cast

from sqlalchemy.orm import Session, sessionmaker

from app import repository
from app.agents.idea_analyst import analyse_idea
from app.llm import AgentError
from app.models import Locale, Stage
from app.schemas import IdeaInput

logger = logging.getLogger(__name__)

INTERRUPTED = "The server restarted during the analysis. Please try again."
UNEXPECTED = "Something went wrong while analysing the idea. Please try again."


def run_idea_analysis(factory: sessionmaker[Session], public_id: str) -> None:
    """queued → analysing → ready | failed."""
    with factory() as session:
        analysis = repository.get_analysis(session, public_id)
        if analysis is None:  # deleted before the job started
            return
        repository.mark_analysing(session, analysis)
        idea = IdeaInput(
            idea=analysis.idea,
            customer=analysis.customer,
            market=analysis.market,
            stage=cast(Stage | None, analysis.stage),
        )
        try:
            result = analyse_idea(idea, cast(Locale, analysis.locale))
        except AgentError as exc:
            # Its message was written to be shown to users (see app.llm).
            repository.mark_failed(session, analysis, str(exc))
            return
        except Exception:
            # A bug: log the details for us, show the user a neutral message.
            logger.exception("Idea analysis %s crashed", public_id)
            repository.mark_failed(session, analysis, UNEXPECTED)
            return
        repository.mark_ready(session, analysis, result.model_dump(mode="json"))


def fail_interrupted_jobs(factory: sessionmaker[Session]) -> None:
    """At startup: jobs live in this process, so any unfinished analysis lost its job."""
    with factory() as session:
        count = repository.fail_unfinished(session, INTERRUPTED)
    if count:
        logger.warning("Marked %d unfinished analyses as failed after a restart", count)
