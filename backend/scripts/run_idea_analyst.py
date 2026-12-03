"""Run the idea analyst ONCE against the real Gemini API and print the result.

Run from backend/ (each run uses 1-2 requests of the free daily quota):

    python -m scripts.run_idea_analyst --locale es
    python -m scripts.run_idea_analyst --locale en --model gemini-3.8-flash
    python -m scripts.run_idea_analyst --locale es --save   # record app/mocks/IdeaAnalysis.es.json

It reads GEMINI_API_KEY from backend/.env and forces AI_MODE=live.
"""

import argparse
import json
import os
import sys
import time
from pathlib import Path

SAMPLE_IDEAS = {
    "en": {
        "idea": "An app for small physiotherapy clinics to send home exercise plans to patients "
        "over WhatsApp, with short videos, and see who is actually doing them.",
        "customer": "Physiotherapy clinics with 1-5 physiotherapists",
        "market": "Spain",
        "stage": "idea",
    },
    "es": {
        "idea": "Una app para clínicas de fisioterapia pequeñas que envía a los pacientes sus "
        "ejercicios para casa por WhatsApp, con vídeos cortos, y muestra quién los está haciendo.",
        "customer": "Clínicas de fisioterapia con 1-5 fisioterapeutas",
        "market": "España",
        "stage": "idea",
    },
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--locale", choices=["en", "es"], default="en")
    parser.add_argument("--model", help="override GEMINI_MODEL for this run")
    parser.add_argument("--save", action="store_true", help="write the answer as the mock file")
    args = parser.parse_args()

    os.environ["AI_MODE"] = "live"
    if args.model:
        os.environ["GEMINI_MODEL"] = args.model

    # Imported here, after the environment is set, because settings are read once.
    from app.agents.idea_analyst import analyse_idea
    from app.config import get_settings
    from app.llm import MOCKS_DIR, AgentError
    from app.schemas import IdeaInput

    print(f"Model: {get_settings().gemini_model} · locale: {args.locale}")
    started = time.perf_counter()
    try:
        result = analyse_idea(IdeaInput(**SAMPLE_IDEAS[args.locale]), args.locale)
    except AgentError as exc:
        print(f"FAILED: {exc}")
        return 1
    print(f"OK in {time.perf_counter() - started:.1f}s · viability {result.viability.total}/100\n")

    # Store what the model returned: the computed total is left out and recalculated on load.
    answer = result.model_dump(mode="json", exclude={"viability": {"total"}})
    text = json.dumps(answer, ensure_ascii=False, indent=2) + "\n"
    print(text)
    if args.save:
        path = Path(MOCKS_DIR) / f"IdeaAnalysis.{args.locale}.json"
        path.write_text(text, encoding="utf-8")
        print(f"Saved {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
