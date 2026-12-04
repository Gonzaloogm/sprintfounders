# Implementation Plan: SprintFounders V1

Source spec: [SPEC.md](SPEC.md) · Status: approved · 2026-12-02

## Overview

We rebuild SprintFounders from a clean base in small vertical slices: first the skeletons and the riskiest
piece (talking to Gemini with structured output), then one complete user path at a time (idea analysis →
rebuttal and verdict → limits, sharing and deletion), then end-to-end tests. Visual design (phase 4 of our
way of working) happens right before the first UI task, so screens are built once.

## How we work on each task

1. Branch `task/NN-short-name` from `main`.
2. Before starting: 2–3 sentences on what we will do and why.
3. Build in small steps that can be checked; tests first where they help.
4. Open a PR that links the SPEC section it implements; CI must be green; you review it, then merge.
5. After the task: mini summary (files touched, new concept, command or technique to remember) and an
   entry in `APRENDIZAJE.md`.
6. Every checkpoint ends with an exercise for you: **review**, **explain** or **debug**.

Definition of done for every task, on top of its own criteria: tests, lint and type checks pass; no
secrets committed; `APRENDIZAJE.md` updated; PR merged.

## Architecture Decisions

- **Two apps in one repo** (`backend/`, `frontend/`), talking over a small JSON API. The backend owns all
  AI logic so the critical code is in Python.
- **One module talks to Gemini** (`backend/app/llm.py`): retries, timeouts and structured output in one
  place; everything else calls it, and tests replace it with recorded responses.
- **Analyses are jobs with a status column**, run in the background and polled by the frontend every 2 s.
  Simple to debug: the state is visible in the database.
- **Pydantic schemas are the contract** for AI output; the frontend gets TypeScript types that mirror them.
- **Mock-AI mode** (`AI_MODE=mock`) makes the backend answer from fixtures, used by e2e tests and demos
  without quota.

## Dependency Graph

```
T0 clean base ─┬─ T1 backend skeleton ─ T2 Gemini client ─┬─ T5 database ─ T6 analyst agent ─ T7 analyses API ─┐
               │                                          │                                                   ├─ T8 form + analysis page ─ T11 rebuttal + verdict UI
               └─ T3 frontend skeleton ───────────────────┼─────────────── (design, phase 4) ──────────────────┘          │
                         T4 CI (after T1, T3)             └─ T9 devil's advocate agent ─ T10 rounds API ────────────────────┘
T12 limits · T13 example · T14 export · T15 delete/retention  (after T11)  →  T16 e2e  →  T17 a11y + errors  →  deploy (phase 7)
```

## Task List

### Stage A — Foundation

- [x] **T0: Clean base and legacy tag** · XS
  - Tag the current `main` as `legacy-v0` and push the tag; remove the old app from `main`, keeping
    `SPEC.md`, `PLAN.md`, `APRENDIZAJE.md`, `README.md` (short "rebuilding" note), `.gitignore`, logo.
  - Acceptance: `git show legacy-v0:backend/services/market_researcher.py` works; `main` has only docs.
  - Verify: `git tag --list`, `git ls-tree --name-only main`.
  - Files: repo root, `README.md`.

- [x] **T1: Backend skeleton** · S
  - FastAPI app with `GET /api/health`, settings from environment, `requirements.txt` and
    `requirements-dev.txt`, ruff, mypy and pytest configured, `.env.example`.
  - Acceptance: `uvicorn app.main:app` serves `{"status":"ok"}`; `pytest`, `ruff check .`, `mypy app` pass.
  - Verify: `pytest`; `curl localhost:8000/api/health`.
  - Files: `backend/app/main.py`, `backend/app/config.py`, `backend/pyproject.toml`, requirements files,
    `backend/tests/test_health.py`.

- [x] **T2: Gemini client with structured output** · S · *high risk, done early*
  - `llm.py` with `generate_structured(prompt, schema)`: retries only on network/5xx/429, timeout, raises
    `AgentError` on invalid output. A tiny manual script makes one real call with a 2-field schema to
    confirm structured output on the free tier (SPEC Open Question 3); read the real quota in AI Studio and
    record it (Open Question 1). Mock-AI mode switch.
  - Acceptance: unit tests cover success, invalid output, retryable and non-retryable errors (all mocked);
    the manual real call returns a valid object; the quota is written in `APRENDIZAJE.md`.
  - Verify: `pytest tests/test_llm.py`; `python -m scripts.check_gemini` (needs your API key).
  - Files: `backend/app/llm.py`, `backend/scripts/check_gemini.py`, `backend/tests/test_llm.py`.

- [x] **T3: Frontend skeleton** · S
  - Next.js 16 + TypeScript strict + Tailwind 4 + `next-intl` with `/en` and `/es`, a placeholder home page
    reading text from `messages/*.json`, ESLint, `typecheck` script, Vitest. Node 26 (the active LTS since October 2026) via `.nvmrc`.
  - Acceptance: `/en` and `/es` show the placeholder in each language; lint, typecheck, test and build pass.
  - Verify: `npm run lint && npm run typecheck && npm test && npm run build`.
  - Files: `frontend/` scaffold, `frontend/messages/en.json`, `frontend/messages/es.json`, `frontend/i18n/*`.

- [x] **T4: Continuous integration** · XS
  - GitHub Actions workflow: backend (ruff, mypy, pytest) and frontend (lint, typecheck, test, build) on
    every PR and on `main`.
  - Acceptance: a PR shows both jobs green; a deliberately failing test turns it red.
  - Verify: open the T4 PR and watch the checks.
  - Files: `.github/workflows/ci.yml`.

#### Checkpoint A
- [x] All checks green in CI; both apps start locally. *(CI checked on 2026-12-03, after the GitHub Actions outage; a broken test turned it red.)*
- [x] **Exercise (explain):** walk me through what happens, step by step, when `generate_structured` gets a
      429 from Gemini, and why we do not retry on a 400.
- [x] **Teaching session: your own skills** *(skipped: you already write and use skills)*.
- [x] **Phase 4 — design:** direction A, *Margin*, chosen from three; see [docs/design/DESIGN.md](design/DESIGN.md).

### Stage B — Slice 1: from idea to analysis

- [x] **T5: Database and the Analysis model** · S
  - SQLAlchemy engine/session, `Analysis` table (public id, locale, idea fields, status, error, result
    JSON, created/expires at), first Alembic migration, SQLite locally.
  - Acceptance: migration creates the table; helper functions create/get/update an analysis; tests use a
    temporary database.
  - Verify: `alembic upgrade head`; `pytest tests/test_db.py`.
  - Files: `backend/app/db.py`, `backend/app/models.py`, `backend/app/repository.py`, `backend/migrations/*`,
    `backend/tests/test_db.py`.

- [x] **T6: Idea analyst agent** · M
  - Prompt adapted from `legacy-v0` (reviewed line by line, renamed "idea analysis", estimates labelled),
    `IdeaAnalysis` schema with 4–6 assumptions, locale-aware output, recorded fixtures in both languages.
  - Acceptance: given a recorded response the agent returns a valid `IdeaAnalysis`; fewer than 4 or more
    than 6 assumptions is rejected; the prompt asks for the interface language.
  - Verify: `pytest tests/test_idea_analyst.py`; one manual real run.
  - Files: `backend/app/agents/idea_analyst.py`, `backend/app/agents/prompt.py`,
    `backend/prompts/idea_analyst.md`, `backend/app/schemas.py`, `backend/app/mocks/IdeaAnalysis.{en,es}.json`
    (the recorded answers, shared by tests and mock mode), `backend/scripts/run_idea_analyst.py`,
    `backend/tests/test_idea_analyst.py`.

- [x] **T7: Analyses API with background job** · M
  - `POST /api/analyses` validates the form, stores the analysis as `queued`, starts the job;
    `GET /api/analyses/{id}` returns status and result. Job moves `queued → analysing → ready | failed`.
  - Acceptance: tests cover the happy path, invalid form (422), AI failure (`failed` with a readable error),
    unknown id (404).
  - Verify: `pytest tests/test_analyses_api.py`; manual `curl` run with mock AI.
  - Files: `backend/app/routers/analyses.py`, `backend/app/services/jobs.py`, `backend/app/main.py`,
    `backend/app/schemas.py` (`NewAnalysis`, `AnalysisOut`), `backend/app/db.py` (session factory),
    `backend/tests/conftest.py`, `backend/tests/test_analyses_api.py`.

- [x] **T8: Form and analysis page** · M
  - New-analysis form (idea required, three optional fields, privacy notice), redirect to
    `/[locale]/a/[id]`, `usePolling` hook, status view, analysis view with the assumptions. Applies the
    chosen design.
  - Acceptance: submitting shows a status within 1 s; ready shows the analysis; failed shows a retry
    button; works in both languages; the hook has unit tests.
  - Verify: `npm test`; manual run against the local backend.
  - Files: `frontend/app/[locale]/new/page.tsx`, `frontend/app/[locale]/a/[id]/page.tsx`,
    `frontend/lib/api.ts`, `frontend/lib/polling.ts` (the logic, tested with fake timers),
    `frontend/lib/usePolling.ts` (the React wrapper), `frontend/components/*`, `frontend/next.config.ts`
    (`/api` forwarded to the backend).

#### Checkpoint B
- [ ] Locally, a real idea goes from form to analysis in both languages.
- [ ] **Exercise (review):** I open a small PR with a hidden bug in the polling hook; you find it.

### Stage C — Slice 2: the founder argues back

- [ ] **T9: Devil's advocate agent** · M
  - Prompt adapted from the legacy VC agent; `Verdict` schema (GO/PIVOT/STOP, four axis scores, ruling per
    objection, 3 questions, pivots when PIVOT, 30-day experiment); receives the analysis, all rounds of
    objections and earlier verdicts.
  - Acceptance: valid verdict from fixtures; every objection gets exactly one ruling; pivots required only
    for PIVOT.
  - Verify: `pytest tests/test_devils_advocate.py`; one manual real run.
  - Files: `backend/app/agents/devils_advocate.py`, `backend/prompts/devils_advocate.md`,
    `backend/app/schemas.py`, fixtures, tests.

- [ ] **T10: Rounds API** · S
  - `Round` table and migration; `POST /api/analyses/{id}/rounds` stores the responses and starts the
    verdict job; `GET` returns all rounds in order.
  - Acceptance: two rounds in a row keep both verdicts; submitting while a job runs is refused (409).
  - Verify: `pytest tests/test_rounds_api.py`.
  - Files: `backend/app/models.py`, migration, `backend/app/routers/analyses.py`, tests.

- [ ] **T11: Rebuttal form and verdict view** · M
  - Agree/disagree + reason per assumption, extra objections, verdict card with axes, rulings, questions,
    pivots and experiment; history of earlier verdicts; "argue again".
  - Acceptance: the full loop works twice in a row in both languages; the rebuttal state has unit tests.
  - Verify: `npm test`; manual run.
  - Files: `frontend/components/rebuttal/*`, `frontend/components/verdict/*`, analysis page.

#### Checkpoint C
- [ ] The core loop works end to end with real Gemini.
- [ ] **Exercise (debug):** I break the verdict schema on purpose; from the error alone you find and fix it.

### Stage D — Protect, share, delete

- [ ] **T12: Usage limits** · S
  - Per-IP (hashed) and global daily counters; over the limit returns 429 with a clear code; frontend shows
    the friendly message and a link to the example.
  - Acceptance: 4th analysis from one IP and any past the global cap are refused; counters reset daily.
  - Verify: `pytest tests/test_limits.py`.
  - Files: `backend/app/services/limits.py`, router, model/migration, tests, one frontend component.

- [ ] **T13: Example analysis** · S
  - Fictional complete example (physiotherapist booking app) in English and Spanish, served from fixtures
    by `GET /api/example`; linked from the home page and the limit message.
  - Acceptance: the example opens with zero AI calls and shows rounds and verdict history.
  - Verify: test asserts no AI call; manual check of both languages.
  - Files: `backend/app/routers/example.py`, fixtures, `frontend/app/[locale]/example/page.tsx`.

- [ ] **T14: Share, Markdown and print** · S
  - Copy-link button, `GET /api/analyses/{id}/export.md`, print view with print styles.
  - Acceptance: the Markdown contains the analysis, every round and every verdict; printing shows no
    buttons or navigation.
  - Verify: `pytest tests/test_export.py`; manual print preview.
  - Files: `backend/app/services/export.py`, router, `frontend/app/[locale]/a/[id]/print/page.tsx`.

- [ ] **T15: Delete and 90-day retention** · S
  - `DELETE /api/analyses/{id}` with a confirmation in the UI; cleanup function that removes expired
    analyses, run on startup and once a day.
  - Acceptance: a deleted analysis returns 404; an analysis with an expiry date in the past is removed.
  - Verify: `pytest tests/test_retention.py`.
  - Files: `backend/app/services/retention.py`, router, UI button, tests.

#### Checkpoint D
- [ ] All user stories in SPEC.md work locally.
- [ ] **Exercise (explain):** why do we store a hash of the IP instead of the IP, and what does that protect
      against?

### Stage E — Prove it

- [ ] **T16: End-to-end tests** · M
  - Playwright with the backend in mock-AI mode: full flow in English and Spanish, limit reached, delete.
    Added to CI.
  - Acceptance: e2e passes locally and in CI.
  - Verify: `npx playwright test`; CI run.
  - Files: `frontend/e2e/*`, `frontend/playwright.config.ts`, `.github/workflows/ci.yml`.

- [ ] **T17: Accessibility and error states** · S
  - Keyboard-only pass, labels, focus order, contrast; clear messages for every failure path. (Phase 6
    reviews with `webapp-testing`, `web-design-guidelines` and `vanity-engineering-review` happen here.)
  - Acceptance: SPEC success criterion 7 holds; no endless spinner anywhere.
  - Verify: manual keyboard run; automated accessibility check in the e2e suite.
  - Files: components touched by the fixes, e2e test.

#### Checkpoint E
- [ ] SPEC success criteria 2–7 and 9 hold. Ready for phase 7.
- [ ] **Exercise (review):** review the full diff of one stage and list anything you would simplify.

### Stage F — Publish (phase 7, ask before publishing)

- [ ] **T18: Production database and hosting** — choose hosts (SPEC Open Question 2), Postgres migration,
      environment variables, deploy backend and frontend. *Asks first.*
- [ ] **T19: README and portfolio material** — English README with GIF, demo link, architecture diagram and
      decisions; short video.

## Skills session (after Checkpoint A)

How a skill works (`SKILL.md` header with `name` and `description`, then instructions; `~/.claude/skills/<name>/`
for all projects or `.claude/skills/<name>/` for this one; the description decides when it triggers), how to
install one from GitHub safely (clone, read `SKILL.md` and any scripts first, then copy the folder), and
creating one together with `skill-creator`: you write it, I review. Candidate: our pre-PR checklist.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Free Gemini quota is smaller than expected (some reports say ~20 requests/day for Flash) | High | Check real quota in T2; fall back to `gemini-3.5-flash-lite`; mock-AI mode for development and e2e |
| Structured output not supported or unreliable on the free tier | High | Proven in T2 before anything depends on it; Pydantic validation plus one repair retry |
| Background jobs die on free hosting (sleep, timeouts) | Medium | Status column means a stuck job is visible; host chosen for this in T18; job marked failed after a timeout |
| Prompts copied from legacy keep old assumptions (market research claims, invented figures) | Medium | Reviewed line by line in T6 and T9; "Estimated" labelling tested |
| Scope grows during the build | Medium | New ideas go to SPEC "Out of Scope", never into the current task |
| Limited time (university and master's) | Medium | Tasks are S/M and each leaves `main` working, so stopping anywhere is safe |

## Open Questions

- Real free quota and model choice: resolved in T2.
- Hosting: resolved in T18.
