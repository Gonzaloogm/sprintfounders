"""/api/analyses end to end: HTTP → database → background job → agent (mock AI) → database → HTTP.

TestClient runs background tasks before returning the response, so after a POST the job has
already finished and a GET shows the final state.
"""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session, sessionmaker

from app import repository
from app.agents.idea_analyst import analyse_idea
from app.config import get_settings
from app.db import get_session_factory
from app.llm import AgentError
from app.main import app
from app.models import Analysis
from app.schemas import IdeaAnalysis, IdeaInput
from app.services import jobs

FORM = {
    "locale": "es",
    "idea": "Una app para clínicas de fisioterapia que envía ejercicios por WhatsApp.",
    "customer": "Clínicas con 1-5 fisioterapeutas",
    "market": "España",
    "stage": "idea",
}


@pytest.fixture
def client(
    session_factory: sessionmaker[Session], monkeypatch: pytest.MonkeyPatch
) -> Iterator[TestClient]:
    """The app on a temporary database, with the AI in mock mode."""
    monkeypatch.setenv("AI_MODE", "mock")
    get_settings.cache_clear()
    app.dependency_overrides[get_session_factory] = lambda: session_factory
    yield TestClient(app)  # not "with": the startup clean-up is tested on its own below
    app.dependency_overrides.clear()
    get_settings.cache_clear()


def fail_agent(monkeypatch: pytest.MonkeyPatch, error: Exception) -> None:
    def broken(idea: IdeaInput, locale: str) -> IdeaAnalysis:
        raise error

    monkeypatch.setattr(jobs, "analyse_idea", broken)


def test_happy_path(client: TestClient) -> None:
    created = client.post("/api/analyses", json=FORM)

    assert created.status_code == 202
    body = created.json()
    assert body["status"] == "queued"  # the response is sent before the job runs
    assert len(body["id"]) == 22

    analysis = client.get(f"/api/analyses/{body['id']}").json()
    assert analysis["status"] == "ready"
    assert analysis["error"] is None
    assert analysis["idea"] == FORM["idea"]
    result = analysis["result"]
    assert 4 <= len(result["assumptions"]) <= 6
    viability = result["viability"]
    assert viability["total"] == sum(
        viability[axis] for axis in ("pain", "competition", "build", "monetisation")
    )


def test_job_marks_the_analysis_as_analysing_while_the_agent_runs(
    client: TestClient, session_factory: sessionmaker[Session], monkeypatch: pytest.MonkeyPatch
) -> None:
    seen: list[str] = []

    def spy(idea: IdeaInput, locale: str) -> IdeaAnalysis:
        with session_factory() as session:
            seen.append(session.scalars(select(Analysis.status)).one())
        return analyse_idea(idea, "es")

    monkeypatch.setattr(jobs, "analyse_idea", spy)

    client.post("/api/analyses", json=FORM)

    assert seen == ["analysing"]


@pytest.mark.parametrize(
    "change",
    [
        {"idea": "too short"},
        {"idea": "x" * 2001},
        {"locale": "fr"},
        {"stage": "series-b"},
        {"customer": "x" * 201},
    ],
    ids=["idea-short", "idea-long", "locale", "stage", "customer-long"],
)
def test_invalid_form_is_422_and_stores_nothing(
    client: TestClient, session: Session, change: dict[str, str]
) -> None:
    response = client.post("/api/analyses", json=FORM | change)

    assert response.status_code == 422
    assert session.scalar(select(func.count()).select_from(Analysis)) == 0


def test_missing_locale_is_422(client: TestClient) -> None:
    form = {key: value for key, value in FORM.items() if key != "locale"}

    assert client.post("/api/analyses", json=form).status_code == 422


def test_ai_failure_ends_failed_with_a_readable_error(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    fail_agent(monkeypatch, AgentError("The AI service is busy right now. Please try again."))

    analysis_id = client.post("/api/analyses", json=FORM).json()["id"]
    analysis = client.get(f"/api/analyses/{analysis_id}").json()

    assert analysis["status"] == "failed"
    assert analysis["error"] == "The AI service is busy right now. Please try again."
    assert analysis["result"] is None


def test_a_bug_ends_failed_without_leaking_details(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    fail_agent(monkeypatch, KeyError("internal_secret_detail"))

    analysis_id = client.post("/api/analyses", json=FORM).json()["id"]
    analysis = client.get(f"/api/analyses/{analysis_id}").json()

    assert analysis["status"] == "failed"
    assert analysis["error"] == jobs.UNEXPECTED
    assert "internal_secret_detail" in caplog.text  # in our logs, not in the response


def test_unknown_id_is_404(client: TestClient) -> None:
    response = client.get("/api/analyses/does-not-exist")

    assert response.status_code == 404
    assert response.json() == {"detail": "Analysis not found"}


def test_job_for_a_deleted_analysis_does_nothing(session_factory: sessionmaker[Session]) -> None:
    jobs.run_idea_analysis(session_factory, "already-gone")  # must not raise


def test_startup_fails_analyses_left_unfinished(
    session: Session, session_factory: sessionmaker[Session]
) -> None:
    queued = repository.create_analysis(session, locale="en", idea="An idea that was queued")
    running = repository.create_analysis(session, locale="en", idea="An idea that was running")
    repository.mark_analysing(session, running)
    done = repository.create_analysis(session, locale="en", idea="An idea that had finished")
    repository.mark_ready(session, done, {"summary": "ok"})

    jobs.fail_interrupted_jobs(session_factory)

    session.expire_all()  # read the rows again from the database
    assert (queued.status, queued.error) == ("failed", jobs.INTERRUPTED)
    assert (running.status, running.error) == ("failed", jobs.INTERRUPTED)
    assert done.status == "ready"
