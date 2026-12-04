"""/api/analyses: start an idea analysis and read its progress."""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session, sessionmaker

from app import repository
from app.db import get_session, get_session_factory
from app.models import Analysis
from app.schemas import AnalysisOut, NewAnalysis
from app.services import jobs

router = APIRouter(prefix="/analyses", tags=["analyses"])

SessionDep = Annotated[Session, Depends(get_session)]
FactoryDep = Annotated[sessionmaker[Session], Depends(get_session_factory)]


@router.post("", status_code=status.HTTP_202_ACCEPTED)
def create_analysis(
    body: NewAnalysis, session: SessionDep, factory: FactoryDep, background: BackgroundTasks
) -> AnalysisOut:
    """Store the analysis as "queued" and start the job after the response is sent.

    202 Accepted means "received, still working": the client polls GET until it finishes.
    """
    analysis = repository.create_analysis(
        session,
        locale=body.locale,
        idea=body.idea,
        customer=body.customer,
        market=body.market,
        stage=body.stage,
    )
    background.add_task(jobs.run_idea_analysis, factory, analysis.public_id)
    return to_out(analysis)


@router.get("/{public_id}")
def read_analysis(public_id: str, session: SessionDep) -> AnalysisOut:
    analysis = repository.get_analysis(session, public_id)
    if analysis is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Analysis not found")
    return to_out(analysis)


def to_out(analysis: Analysis) -> AnalysisOut:
    """Database row → API response. The stored result is validated again on the way out."""
    return AnalysisOut.model_validate(
        {
            "id": analysis.public_id,
            "locale": analysis.locale,
            "status": analysis.status,
            "idea": analysis.idea,
            "customer": analysis.customer,
            "market": analysis.market,
            "stage": analysis.stage,
            "error": analysis.error,
            "result": analysis.result,
            "created_at": analysis.created_at,
            "expires_at": analysis.expires_at,
        }
    )
