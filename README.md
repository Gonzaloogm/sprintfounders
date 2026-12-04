<p align="center">
  <img src="docs/assets/logo.png" alt="SprintFounders" width="300">
</p>

<p align="center">
  <strong>An honest critique of your startup idea, before you spend time or money on it.</strong>
</p>

<p align="center">
  <img alt="Status: rebuilding V1" src="https://img.shields.io/badge/status-rebuilding%20V1-orange">
  <a href="https://github.com/Gonzaloogm/sprintfounders/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Gonzaloogm/sprintfounders/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Python 3.13" src="https://img.shields.io/badge/python-3.13-blue">
  <img alt="FastAPI" src="https://img.shields.io/badge/backend-FastAPI-009688">
  <img alt="Next.js 16" src="https://img.shields.io/badge/frontend-Next.js%2016-black">
  <img alt="Gemini free tier" src="https://img.shields.io/badge/AI-Gemini%20free%20tier-8E75B2">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green">
</p>

---

## What it does

Most AI tools agree with you. SprintFounders is built to argue.

1. **Describe your idea** in a short form: the idea, and optionally who it is for, the market and how far
   along you are. No account needed.
2. **Get an idea analysis.** An AI analyst maps the problem, the customer, likely alternatives and risks,
   and lists the **4–6 key assumptions** your idea depends on. Any figure you did not provide is labelled
   *Estimated* and explained.
3. **Argue back.** For each assumption, agree or disagree and say why.
4. **Get a verdict.** An AI devil's advocate rules on every objection (accepted, partly accepted,
   rejected), scores the idea on four axes and gives **GO, PIVOT or STOP**, with the three questions that
   decide the idea and **one cheap experiment to run in the next 30 days**.
5. **Argue again**, as many rounds as you like; every verdict is kept. Share the result by link, download
   it as Markdown or print it.

Available in English and Spanish.

## Project status

V1 is being **rebuilt from a clean base**, one small, reviewed task at a time. The previous version is kept
at the [`legacy-v0`](../../tree/legacy-v0) tag.

| Stage | Contents | Status |
|---|---|---|
| A. Foundation | Backend and frontend skeletons, Gemini client, CI | Done (checkpoint pending) |
| B. Idea analysis | Database, analyst agent, analyses API, form and results page | Planned |
| C. Arguing back | Devil's advocate agent, rounds, verdict view | Planned |
| D. Protect and share | Usage limits, example analysis, export, deletion | Planned |
| E. Prove it | End-to-end tests, accessibility | Planned |
| F. Publish | Hosting, demo link, walkthrough | Planned |

Task-level progress: [docs/PLAN.md](docs/PLAN.md).

## Architecture

```mermaid
flowchart LR
    U([Browser]) --> FE[Next.js frontend<br/>/en · /es]
    FE -->|JSON API + polling| BE[FastAPI backend]
    BE --> DB[(SQLite / Postgres)]
    BE --> J[Background jobs] --> AG[Agents<br/>idea analyst · devil's advocate]
    AG --> LLM[llm.py] --> G[[Gemini API]]
```

- The **frontend** renders pages per language and polls the API while a job runs.
- The **backend** validates every input, runs each analysis as a background job and stores its status, so
  progress and failures are always visible.
- **Agents** return structured output validated against Pydantic schemas; only `llm.py` talks to Gemini,
  which keeps retries, timeouts and tests in one place.

Full details, sequence and state diagrams, and the data model: [docs/architecture.md](docs/architecture.md).

## Key decisions

Each one has a short record with context, alternatives and trade-offs in [docs/decisions/](docs/decisions/).

| Decision | Why |
|---|---|
| [Rebuild from a clean base](docs/decisions/0001-rebuild-from-a-clean-base.md) | Every file written and reviewed on purpose |
| [Next.js + FastAPI](docs/decisions/0002-nextjs-frontend-fastapi-backend.md) | The critical AI logic lives in Python |
| [Gemini free tier, structured output, one client module](docs/decisions/0003-gemini-free-tier-with-structured-output.md) | Zero budget; renderable, validated output |
| [Background jobs with polling](docs/decisions/0004-background-jobs-and-polling.md) | Visible state, works on free hosting |
| [No accounts: unguessable links and limits](docs/decisions/0005-no-accounts-unguessable-links-and-limits.md) | Try it in seconds, protect the free quota |
| [SQLite locally, Postgres in production](docs/decisions/0006-sqlite-locally-postgres-in-production.md) | No local setup, free persistent hosting |
| [English and Spanish via the URL](docs/decisions/0007-two-languages-with-locale-in-the-url.md) | Predictable, easy to extend |
| [No web search in V1](docs/decisions/0008-no-web-search-in-v1.md) | Not on the free tier; estimates are labelled honestly |

## Tech stack

| Area | Tools |
|---|---|
| Backend | Python 3.13, FastAPI, Pydantic 2, pydantic-settings |
| AI | Google Gen AI SDK (`google-genai`), Gemini with structured output |
| Data | SQLAlchemy 2, Alembic, SQLite / Postgres |
| Frontend | Next.js 16, React 19, TypeScript (strict), Tailwind CSS 4, next-intl |
| Quality | pytest, ruff, mypy (strict), ESLint, Vitest, Playwright, GitHub Actions |

## Getting started

Requirements: Python 3.13 and Node 26 (`nvm use` reads `frontend/.nvmrc`).

**Backend**

```bash
git clone https://github.com/Gonzaloogm/sprintfounders.git
cd sprintfounders/backend
python3.13 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
alembic upgrade head   # create the local SQLite database
uvicorn app.main:app --reload --port 8000
```

Then open <http://localhost:8000/api/health> or the interactive API docs at <http://localhost:8000/docs>.

Checks, from `backend/`:

```bash
pytest -q              # tests (the AI is always mocked)
ruff check .           # lint
ruff format --check .  # formatting
mypy app tests scripts # static types
alembic check          # models and migrations agree
```

**Frontend**, in a second terminal:

```bash
cd sprintfounders/frontend
nvm use && npm install
npm run dev            # http://localhost:3000 redirects to /en or /es
```

The frontend forwards `/api/...` to the backend at `http://localhost:8000` (set `BACKEND_URL` to change it),
so keep the backend running in the first terminal. With `AI_MODE=mock` (the default) an analysis finishes
at once with a recorded answer.

Checks, from `frontend/`:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Repository layout

```
backend/            FastAPI app, agents, tests
frontend/           Next.js app: pages per locale, translations
docs/
  architecture.md   components, flows, data model
  decisions/        architecture decision records
  design/           design system (DESIGN.md) and the directions compared
  SPEC.md           V1 specification: scope, boundaries, success criteria
  PLAN.md           ordered tasks with acceptance criteria
  APRENDIZAJE.md    learning log (Spanish)
CONTRIBUTING.md     workflow, branches, commits, checks
```

## How this project is built

The project doubles as a learning exercise in building, reviewing and debugging an AI application with
an AI pair programmer. The way of working is written down so it can be repeated:

- **Spec first, then plan:** [SPEC.md](docs/SPEC.md) defines scope and success criteria;
  [PLAN.md](docs/PLAN.md) breaks it into small tasks, each with acceptance criteria.
- **One task, one branch, one pull request**, merged only when checks pass. See
  [CONTRIBUTING.md](CONTRIBUTING.md).
- **Decisions are recorded** when they are made, with the alternatives that were rejected.
- **What was learned** is kept in a log, in Spanish: [APRENDIZAJE.md](docs/APRENDIZAJE.md).

## Privacy

SprintFounders uses the Gemini API free tier, under which Google may use submitted text to improve its
products. Do not enter confidential information. Analyses can be deleted at any time and are removed
automatically after 90 days.

## License

[MIT](LICENSE) © 2026 Gonzalo Gardón.
