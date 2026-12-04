"""Pydantic models at the edges: what the form sends (IdeaInput) and what the agents return.

Field descriptions are sent to Gemini as part of the JSON schema, so they double as instructions.
The limits (lengths, list sizes, score ranges) are checked when the answer is validated: an answer
outside them is rejected and retried once (see app.llm).
"""

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, computed_field

from app.models import Locale, Stage, Status

Confidence = Literal["low", "medium", "high"]
ShortText = Annotated[str, Field(max_length=200)]


class IdeaInput(BaseModel):
    """The new-analysis form. Same limits as the analyses table columns."""

    model_config = ConfigDict(str_strip_whitespace=True)

    idea: str = Field(min_length=20, max_length=2000)
    customer: str | None = Field(default=None, max_length=200)
    market: str | None = Field(default=None, max_length=100)
    stage: Stage | None = None


class Assumption(BaseModel):
    statement: str = Field(
        max_length=300, description="Something that must be true for the idea to work."
    )
    confidence: Confidence = Field(description="How likely it is to be true, given what we know.")
    why_it_matters: str = Field(max_length=400, description="What breaks if it is false.")


class Estimate(BaseModel):
    """A figure the founder did not give. The UI labels every one of these "Estimated"."""

    label: str = Field(max_length=100, description="What is being estimated.")
    value: str = Field(max_length=100, description="The figure and its unit, e.g. '~12,000 shops'.")
    reasoning: str = Field(max_length=400, description="How the figure was reached, step by step.")


class Viability(BaseModel):
    """Four scores from 0 to 25. The total is added up here, never by the model."""

    pain: int = Field(ge=0, le=25, description="How urgent and costly the problem is.")
    competition: int = Field(ge=0, le=25, description="Room left: 25 means no real alternative.")
    build: int = Field(ge=0, le=25, description="Ease of building a first version: 25 = weeks.")
    monetisation: int = Field(ge=0, le=25, description="How clearly someone will pay.")
    reason: str = Field(max_length=400, description="Why the lowest score is the lowest.")

    @computed_field  # type: ignore[prop-decorator]
    @property
    def total(self) -> int:
        return self.pain + self.competition + self.build + self.monetisation


class IdeaAnalysis(BaseModel):
    """The idea analyst's report."""

    summary: str = Field(max_length=400, description="The idea and the verdict in 1-2 sentences.")
    problem: str = Field(max_length=600, description="What hurts, for whom, and how often.")
    target_customer: str = Field(max_length=300, description="A concrete first customer group.")
    alternatives: list[ShortText] = Field(
        min_length=2, max_length=5, description="What they use today, including doing nothing."
    )
    risks: list[ShortText] = Field(min_length=2, max_length=5)
    estimates: list[Estimate] = Field(max_length=4)
    viability: Viability
    assumptions: list[Assumption] = Field(min_length=4, max_length=6)


# --- API -----------------------------------------------------------------------------------------


class NewAnalysis(IdeaInput):
    """POST /api/analyses: the form plus the interface language the agents must answer in."""

    locale: Locale


class AnalysisOut(BaseModel):
    """GET /api/analyses/{id}. The frontend polls it until status is "ready" or "failed"."""

    id: str = Field(description="The public id used in share links.")
    locale: Locale
    status: Status
    idea: str
    customer: str | None
    market: str | None
    stage: Stage | None
    error: str | None = Field(description='Set when status is "failed"; safe to show.')
    result: IdeaAnalysis | None = Field(description='Set when status is "ready".')
    created_at: datetime
    expires_at: datetime
