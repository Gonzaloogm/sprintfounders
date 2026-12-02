"""Make ONE real Gemini call to confirm the key, the model and structured output work.

Run from backend/ (it uses 1 request of the free daily quota):

    python -m scripts.check_gemini

It reads GEMINI_API_KEY and GEMINI_MODEL from backend/.env and forces AI_MODE=live.
"""

import os
import sys
import time

from pydantic import BaseModel

os.environ["AI_MODE"] = "live"

from app.config import get_settings  # noqa: E402  (must run after AI_MODE is set)
from app.llm import AgentError, generate_structured  # noqa: E402


class Capital(BaseModel):
    city: str
    population_millions: float


def main() -> int:
    model = get_settings().gemini_model
    print(f"Model: {model}")
    started = time.perf_counter()
    try:
        result = generate_structured(
            "What is the capital of Spain and its approximate population in millions?", Capital
        )
    except AgentError as exc:
        print(f"FAILED: {exc}")
        return 1
    print(f"OK in {time.perf_counter() - started:.1f}s: {result!r}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
