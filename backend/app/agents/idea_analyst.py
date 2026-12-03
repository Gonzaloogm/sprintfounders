"""The idea analyst: maps a startup idea and the 4-6 assumptions it depends on."""

from app.agents.prompt import as_data, render_prompt
from app.llm import generate_structured
from app.models import Locale
from app.schemas import IdeaAnalysis, IdeaInput

LANGUAGE_NAMES: dict[Locale, str] = {"en": "English", "es": "Spanish"}


def build_prompt(idea: IdeaInput, locale: Locale) -> str:
    return render_prompt(
        "idea_analyst",
        language=LANGUAGE_NAMES[locale],
        idea=as_data(idea.idea),
        customer=as_data(idea.customer),
        market=as_data(idea.market),
        stage=as_data(idea.stage),
    )


def analyse_idea(idea: IdeaInput, locale: Locale) -> IdeaAnalysis:
    """Run the idea analyst and return a validated result, or raise AgentError."""
    return generate_structured(build_prompt(idea, locale), IdeaAnalysis, mock_variant=locale)
