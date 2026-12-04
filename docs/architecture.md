# Architecture

This document describes the V1 architecture defined in [SPEC.md](SPEC.md). Parts that do not exist yet
are marked *planned*; the [plan](PLAN.md) says in which task each one is built.

## System overview

```mermaid
flowchart LR
    U([Founder's browser])
    subgraph FE [Frontend · Next.js]
        P[Pages per locale<br/>/en · /es]
        C[API client + polling hook]
    end
    subgraph BE [Backend · FastAPI]
        R[HTTP routers]
        J[Job runner]
        A[Agents<br/>idea analyst · devil's advocate]
        L[llm.py<br/>the only Gemini client]
        S[Services<br/>limits · export · retention]
    end
    DB[(SQLite locally<br/>Postgres in production)]
    G[[Gemini API<br/>free tier]]

    U --> P --> C -->|JSON over HTTP| R
    R --> S
    R -->|start job| J --> A --> L --> G
    R --> DB
    J --> DB
    S --> DB
```

Two applications live in one repository and talk over a small JSON API:

| Part | Responsibility | Why it lives there |
|---|---|---|
| **Frontend** (`frontend/`) | Pages, forms, polling, translations | Next.js gives routing per locale, server rendering and a good developer experience |
| **Backend** (`backend/`) | Validation, agents, prompts, jobs, persistence, limits | All AI logic in Python, the strongest language of the team, with Pydantic as the contract |
| **Database** | Analyses, rounds, usage counters | Relational data with clear relations; SQLite needs no setup locally |
| **Gemini** | Text generation with structured output | Free tier, structured output against a JSON schema |

## Request flow: from idea to verdict

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant API as FastAPI
    participant DB as Database
    participant W as Job runner
    participant AI as Gemini

    B->>API: POST /api/analyses {idea, customer, market, stage, locale}
    API->>API: validate input · check usage limits
    API->>DB: insert analysis (status = queued)
    API-->>B: 201 {id}
    API->>W: start idea analysis job
    W->>DB: status = analysing
    W->>AI: idea analyst prompt + IdeaAnalysis schema
    AI-->>W: JSON
    W->>W: validate with Pydantic
    W->>DB: save result · status = ready
    loop every 2 s until ready or failed
        B->>API: GET /api/analyses/{id}
        API-->>B: status (+ result when ready)
    end
    B->>API: POST /api/analyses/{id}/rounds {responses, objections}
    Note over API,AI: same pattern: queued → running → ready, devil's advocate + Verdict schema
```

### Job lifecycle

```mermaid
stateDiagram-v2
    [*] --> queued: request accepted
    queued --> analysing: job starts
    analysing --> ready: valid AI output saved
    analysing --> failed: AI error, invalid output after retry, or timeout
    queued --> failed: server restarted before the job finished
    analysing --> failed: server restarted during the job
    failed --> queued: user retries
    ready --> [*]
```

Every state is stored in the database, so a stuck or failed job is visible in one query and the
frontend never waits on a connection that might drop.

- `POST /api/analyses` answers **202 Accepted** with the analysis in `queued`; the job runs right after
  the response, as a FastAPI background task in the same process.
- The job opens **its own session** (the request's one is closed by then) and **never raises**: AI errors
  store their user-safe message, any other exception is logged and stored as a neutral message.
- Jobs live in the server process, so a restart loses them. At **startup** every `queued` or `analysing`
  analysis is marked `failed` ("the server restarted"), so polling always ends. This assumes **one
  server process**: with several workers, one starting up would fail another's running jobs. A real job
  queue would remove that limit; it is not needed for V1.

## Backend layout

```
backend/
  app/
    main.py        FastAPI app, routers, startup clean-up            (built, T1, T7)
    config.py      settings from environment variables              (built, T1)
    llm.py         Gemini client: retries, timeouts, structured output (built, T2)
    mocks/         canned AI answers for AI_MODE=mock, one per language (built, T2, T6)
    db.py          SQLAlchemy engine, session, UTC-aware timestamps  (built, T5)
    models.py      tables: Analysis                                  (built, T5)
    repository.py  create/get/update analyses; the only place with queries (built, T5)
    schemas.py     Pydantic schemas: IdeaInput, IdeaAnalysis         (built, T6)
    agents/        idea_analyst.py, prompt.py (render + escape)      (built, T6; T9 next)
    routers/       analyses.py: POST and GET /api/analyses           (built, T7)
    services/      jobs.py built (T7); limits, export, retention     (planned, T12–T15)
  prompts/         prompt templates, one file per agent             (built, T6)
  migrations/      Alembic migrations; `alembic check` keeps them in step (built, T5)
  scripts/         check_gemini.py, run_idea_analyst.py: real calls by hand (built, T2, T6)
  tests/           pytest, Gemini always mocked                     (built, T1)
```

Rules that keep it simple:

- **Only `llm.py` imports the Gemini SDK.** Agents call `generate_structured(prompt, schema)`. Tests replace
  that one function, and switching model or provider touches one file.
- **Pydantic at every boundary.** Request bodies, agent output and responses are validated models; the AI's
  JSON is never trusted before validation.
- **One prompt per agent, in English, answering in the interface language.** Templates use
  `string.Template` (`$idea`). The founder's text goes inside `<idea>…</idea>` tags, is declared to be
  data, and has its angle brackets replaced so it cannot close the tag (prompt injection).
- **The model never does arithmetic.** It returns four 0–25 scores; the total is a computed field.
- **Queries live in `repository.py`.** Routers and jobs call `create_analysis`, `get_analysis` and the
  `mark_*` helpers; they never build SQL themselves.
- **Migrations never import app code.** They are history: a model renamed later must not break an old
  migration. `UTCDateTime` is written into them as a plain `sa.DateTime(timezone=True)`.
- **Routers stay thin.** They validate, call a service and return; logic lives in services and agents,
  where it is tested without HTTP.

## Frontend layout

```
frontend/
  app/[locale]/    root layout and pages, one copy per language        (built, T3)
  i18n/            routing (locales) and request config (messages)     (built, T3)
  messages/        en.json, es.json; a test checks both have the same keys (built, T3)
  proxy.ts         sends "/" to /en or /es (Next 16's name for middleware) (built, T3)
  app/[locale]/new/      the new-analysis form                         (built, T8)
  app/[locale]/a/[id]/   status, failure with retry, finished analysis (built, T8)
  lib/api.ts       typed client for the backend API (types mirror schemas.py) (built, T8)
  lib/polling.ts   polling logic without React, tested with fake timers  (built, T8)
  lib/usePolling.ts  thin React hook over polling.ts                    (built, T8)
  components/      form, analysis view, margin note, estimated tag     (built, T8; verdict T11)
```

- **The locale is the first URL segment** and the root layout lives in `app/[locale]/`, so Next.js
  exposes it through `next/root-params` and `next-intl` reads it without passing it down as props.
- **Server Components by default.** Translations are rendered on the server; Client Components are added
  only where the page needs interaction (form, polling).

## Data model (*planned*, T5 and T10)

```mermaid
erDiagram
    ANALYSIS ||--o{ ROUND : has
    ANALYSIS {
        string public_id "random, unguessable"
        string locale "en | es"
        text idea
        string customer "optional"
        string market "optional"
        string stage "optional"
        string status "queued | analysing | ready | failed"
        json result "IdeaAnalysis"
        datetime created_at
        datetime expires_at "created + 90 days"
    }
    ROUND {
        int number
        json responses "agree/disagree + reason per assumption"
        json objections "free-form"
        string status
        json verdict "Verdict"
        datetime created_at
    }
    USAGE {
        string ip_hash "never the raw IP"
        date day
        int count
    }
```

## Cross-cutting concerns

| Concern | Approach |
|---|---|
| **Cost and quota** | Per-IP (hashed) and global daily limits; model and limits set by environment variables; mock-AI mode for development and tests |
| **Reliability** | Retries only on network, 5xx and 429 errors; timeout per call; invalid AI output is retried once, then the job fails with a readable message |
| **Privacy** | Notice before submitting (the Gemini free tier may use inputs to improve Google's products); delete button; automatic deletion after 90 days; no idea text or raw IPs in logs |
| **Internationalisation** | Locale in the URL; translations in `messages/*.json`; agents answer in the interface language |
| **Testing** | pytest with recorded AI responses, Vitest for frontend logic, Playwright for the full flow in both languages |
| **Accessibility** | Mobile first, keyboard usable, labelled form fields, WCAG AA contrast |

The reasons behind each of these choices are recorded in [decisions/](decisions/).
