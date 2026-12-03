# Spec: SprintFounders — V1

Status: approved · Last updated: 2026-12-02
Decisions behind this spec: [decision records](decisions/) and the learning log, [APRENDIZAJE.md](APRENDIZAJE.md) (session 1, decisions 1–33).

## Objective

**What:** a web app where a founder with a startup idea gets an honest, structured critique before
spending time or money on it. An AI analyst maps the idea and its key assumptions, the founder argues
back on each assumption, and an AI devil's advocate rules on every objection and gives a verdict with a
cheap experiment to run next. The discussion can go several rounds.

**Who:** people at the idea stage: students, first-time founders, side-project builders.

**Why this project exists:** to learn to build, review and debug a full-stack AI app, and to have a
portfolio piece whose engineering choices can be explained. It is not aimed at revenue.

### User stories (V1)

1. As a founder, I describe my idea in a short form (idea required; target customer, market/country and
   stage optional) and start an analysis without creating an account.
2. While it runs, I see its current status (queued, analysing, ready, failed) and it never hangs silently.
3. I get an **idea analysis**: problem, target customer, likely alternatives, risks and a viability score,
   plus **4–6 key assumptions**, each with a confidence level and why it matters. Any figure not given
   by me is labelled "Estimated" with its reasoning.
4. For each assumption I choose **agree** or **disagree** and, when I disagree, write why.
5. The **devil's advocate** returns: a GO / PIVOT / STOP verdict, a 0–100 score over four axes, a ruling
   on each of my objections (accepted, partly accepted, rejected) with reasons, the 3 questions that
   decide the idea, 1–2 concrete pivots if the verdict is PIVOT, and one experiment for the next 30 days.
6. I can add new objections and ask for a new verdict; earlier verdicts stay visible as history.
7. I can share the analysis by link, download it as Markdown, and print it cleanly (browser "Save as PDF").
8. I can delete my analysis. Analyses are deleted automatically after 90 days.
9. I can use the whole app in English or Spanish; the agents answer in the interface language.
10. Before submitting, I see a clear notice that the free AI tier may use my text to improve Google's
    products, so I should not enter confidential information.
11. When the daily limit is reached, I see a friendly message and a complete example analysis instead.
12. On the home page I can open a complete, fictional example analysis (with rebuttal rounds) without
    spending any AI quota.

## Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript 5 (strict), Tailwind CSS 4 | Versions already used by the project |
| i18n | `next-intl`, locale in the URL (`/en`, `/es`) | Message files per language; easy to add more |
| Backend | Python 3.13, FastAPI, Pydantic 2, pydantic-settings | All agent logic, prompts and validation live here |
| AI | Google Gen AI SDK (`google-genai`), structured output with Pydantic schemas | Single SDK: no LangChain, no LangGraph |
| Database | SQLAlchemy 2 + Alembic migrations; SQLite locally, Postgres (Supabase or Neon free) in production | |
| Jobs | Analyses run as background jobs with a status column; the frontend polls every 2 s | No streaming |
| Tests | pytest (Gemini mocked), Vitest + Testing Library, Playwright e2e | |
| Quality | ruff, mypy (backend); ESLint, `tsc --noEmit` (frontend) | |
| CI | GitHub Actions on every pull request | |

**AI model (verified 2026-12-02 on the official pricing and models pages):** free-tier text models
include `gemini-3.8-flash` (stable) and `gemini-3.5-flash-lite` (stable). Default: `gemini-3.5-flash-lite`
(changed in T6: Flash returned 503 "high demand" on every test, and Lite allows 500 requests a day, not 20); model name, per-IP limit and global daily limit are environment variables. The exact
per-project free quota is only shown in Google AI Studio and must be read once the API key exists
(Open Question 1). Grounding with Google Search is **not** available on the free tier for current
models, so V1 has no web search (see Out of Scope).

## Commands

```bash
# Backend (from backend/)
python3.13 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000     # dev server
pytest                                        # all backend tests
ruff check . && ruff format --check .         # lint + format check
mypy app                                      # type check
alembic upgrade head                          # apply migrations

# Frontend (from frontend/, Node 26 via .nvmrc)
npm ci
npm run dev                                   # http://localhost:3000
npm run lint && npm run typecheck             # ESLint + tsc --noEmit
npm test                                      # Vitest
npm run build
npx playwright test                           # e2e (needs both servers running, AI mocked)
```

## Project Structure

```
backend/
  app/
    main.py            → FastAPI app, routers, CORS
    config.py          → settings from environment variables
    db.py              → engine and session
    models.py          → SQLAlchemy tables
    schemas.py         → Pydantic request/response and agent output schemas
    routers/           → HTTP endpoints (analyses, export)
    agents/            → idea analyst and devil's advocate: prompt + schema + call
    services/          → jobs, rate limiting, retention cleanup, Markdown export
    llm.py             → the only module that talks to Gemini (retries, timeouts)
  prompts/             → prompt templates, one file per agent and language notes
  migrations/          → Alembic
  tests/               → pytest; fixtures hold recorded AI responses
frontend/
  app/[locale]/        → pages: home, new analysis, analysis view, print view
  components/          → small, single-purpose components
  lib/                 → API client, polling hook, formatting
  messages/            → en.json, es.json
  tests/               → Vitest unit tests
  e2e/                 → Playwright tests
docs/
  architecture.md      → components, request flow, job lifecycle, data model
  decisions/           → architecture decision records (ADRs)
  SPEC.md, PLAN.md     → this spec and the task plan
  APRENDIZAJE.md       → learning log (Spanish)
README.md, CONTRIBUTING.md
```

The previous code base is kept at the git tag `legacy-v0`; prompts and schemas are copied from it by hand
and reviewed one by one.

## Domain Model (conceptual)

- **Analysis**: public id (random, unguessable), locale, idea fields, status, error message, created at,
  expires at (created + 90 days).
- **Idea analysis result**: the analyst's report and its 4–6 assumptions.
- **Round**: the founder's responses (agree/disagree + reason per assumption, plus free-form new
  objections) and the devil's advocate verdict for that round. An analysis has one or more rounds;
  all are kept.
- **Usage counter**: analyses started per IP per day and in total per day (IP stored as a hash only).

## API (first draft, refined in PLAN.md)

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/analyses` | Create an analysis from the form; starts the idea analysis job |
| GET | `/api/analyses/{id}` | Status, result, rounds (used for polling) |
| POST | `/api/analyses/{id}/rounds` | Submit rebuttals; starts the verdict job |
| DELETE | `/api/analyses/{id}` | Delete the analysis |
| GET | `/api/analyses/{id}/export.md` | Markdown download |
| GET | `/api/example?locale=en` | The fictional example analysis |
| GET | `/api/health` | Health check |

## Code Style

Backend: typed, small functions, Pydantic at every boundary, one module talks to the AI.

```python
class Assumption(BaseModel):
    statement: str = Field(max_length=300)
    confidence: Literal["low", "medium", "high"]
    why_it_matters: str = Field(max_length=400)


async def analyse_idea(idea: IdeaInput, locale: Locale) -> IdeaAnalysis:
    """Run the idea analyst and return a validated result, or raise AgentError."""
    prompt = render_prompt("idea_analyst", idea=idea, locale=locale)
    return await generate_structured(prompt, schema=IdeaAnalysis)
```

Frontend: server components by default, client components only where there is interaction; one
component per file; no text in components, only `next-intl` keys.

```tsx
export function AssumptionRow({ assumption, value, onChange }: AssumptionRowProps) {
  const t = useTranslations("rebuttal");
  return (
    <fieldset>
      <legend>{assumption.statement}</legend>
      <AgreeDisagree value={value.stance} onChange={(stance) => onChange({ ...value, stance })} />
      {value.stance === "disagree" && (
        <label>
          {t("reason")}
          <textarea value={value.reason} onChange={(e) => onChange({ ...value, reason: e.target.value })} />
        </label>
      )}
    </fieldset>
  );
}
```

Conventions: Python `snake_case`, TypeScript `camelCase`, components `PascalCase`; commits in English,
imperative mood, no AI co-author lines; one branch and one pull request per PLAN.md task.

## Testing Strategy

| Level | Tool | What it covers | Where |
|---|---|---|---|
| Unit (backend) | pytest | schemas, prompt rendering, rate limiting, retention, export | `backend/tests/` |
| API (backend) | pytest + FastAPI test client, Gemini mocked with recorded responses | each endpoint, job status changes, error paths | `backend/tests/` |
| Unit (frontend) | Vitest + Testing Library | polling hook, form validation, rebuttal state | `frontend/tests/` |
| End to end | Playwright, backend in mock-AI mode | full flow in English and Spanish: form → analysis → rebuttal → verdict → export | `frontend/e2e/` |

No test calls the real Gemini API. Coverage target: every endpoint and every agent output path
(success, invalid AI output, AI failure, limit reached) has at least one test. Real-API checks are manual.

## Boundaries

- **Always:** run tests, lint and type checks before opening a PR; validate every input and every AI output
  with Pydantic; keep secrets in `.env` (never committed); label estimated figures; explain each step for
  `APRENDIZAJE.md`.
- **Ask first:** adding a dependency; changing the database schema; changing CI; changing a prompt's
  output schema; anything that costs money; publishing or deploying.
- **Never:** commit secrets or `.env`; call the real AI in tests; log the founder's idea text or raw IPs;
  merge with failing CI; add AI co-author lines to commits.

## Success Criteria (V1 is done when)

1. The app is deployed at a public URL on free tiers.
2. The full flow works in English and Spanish: form → idea analysis → rebuttal → verdict → second round →
   share link, Markdown download and print view.
3. An analysis starts showing status within 1 s of submitting, and a failed AI call ends in a visible,
   retryable error state, never an endless spinner.
4. Limits work: the 4th analysis from the same IP in a day, and any analysis past the global daily cap,
   are refused with the friendly message and the example analysis.
5. Delete works immediately, and analyses older than 90 days are removed by the cleanup job.
6. CI is green on `main`, including the Playwright e2e test of the main flow in both languages.
7. Keyboard-only use works for the whole flow, form fields have labels, and text contrast meets WCAG AA.
8. The README (English) has a GIF of the flow, the demo link, an architecture diagram and the key decisions.
9. `APRENDIZAJE.md` is up to date.

## Out of Scope (Deferred to V2+)

- **Experiment follow-up** (headline V2 feature): come back after 30 days, report what happened, and get
  an updated verdict based on real results.
- **Web search with sources** (real competitors with links): grounding is not on the Gemini free tier.
- Architect, UI/UX and CFO agents; Pivot as its own agent.
- `ai-context.md` export for coding agents.
- User accounts and a personal list of analyses.
- Editing the idea and keeping versions of it.
- More languages than English and Spanish.
- Builder, Debugger and code sandbox (removed for good, not deferred).

## Open Questions

1. **Real free quota** *(answered in T2, 2026-12-02)*: `gemini-3.8-flash` allows 5 requests per minute and
   20 per day; `gemini-3.5-flash-lite` allows 15 per minute and 500 per day. Limits in T12 are set from
   these numbers (a full analysis uses 2+ AI calls).
2. **Hosting (phase 7):** background jobs need a backend that can run for about a minute per request.
   Candidates: Render or Fly for FastAPI, Vercel for Next.js; Supabase or Neon for Postgres.
3. **Structured output on the free tier** *(answered in T2, 2026-12-02)*: works. A real call to
   `gemini-3.5-flash-lite` returned a valid object in 1.4 s. The same call to `gemini-3.8-flash` got
   503 "high demand" three times, so the default model is still open (see the learning log).
