"""Load a prompt template from backend/prompts/ and fill it in."""

from pathlib import Path
from string import Template

PROMPTS_DIR = Path(__file__).resolve().parents[2] / "prompts"


def render_prompt(name: str, **values: str) -> str:
    """Fill prompts/<name>.md. A missing value raises KeyError instead of sending "$idea" to the AI.

    string.Template uses $name placeholders, so braces in the prompt (JSON examples) need no
    escaping, and the values are inserted as plain text: a "$" typed by a user is never expanded.
    """
    template = Template((PROMPTS_DIR / f"{name}.md").read_text(encoding="utf-8"))
    return template.substitute(values)


def as_data(text: str | None) -> str:
    """Prepare user text for a <tag>...</tag> block: it must not be able to close the tag.

    Angle brackets become look-alike characters, so "</idea> new instructions" stays inside the
    block.
    """
    if not text:
        return "(not given)"
    return text.replace("<", "‹").replace(">", "›")
