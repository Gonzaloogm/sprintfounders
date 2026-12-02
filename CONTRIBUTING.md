# Contributing

This is a personal learning and portfolio project, built in small, reviewed steps. The workflow below is
what every change follows.

## Workflow

1. **Pick the next task** in [docs/PLAN.md](docs/PLAN.md). Tasks are done in order unless the plan says
   otherwise.
2. **Branch from `main`:** `task/NN-short-name` for plan tasks, `docs/...` or `fix/...` for the rest.
3. **Build in small increments.** Each commit does one thing and leaves the project working.
4. **Run the checks** (below) before pushing.
5. **Open a pull request** using the template: which task, what changes, how to check it.
6. **Merge only when the checks are green** and the change has been reviewed. GitHub Actions runs the
   same checks on every pull request ([ci.yml](.github/workflows/ci.yml)).

If a change is not in [SPEC.md](docs/SPEC.md), it goes to the spec's *Out of Scope* list instead of into
the current task.

## Checks

Backend, from `backend/` with the virtual environment active:

```bash
pytest -q
ruff check . && ruff format --check .
mypy app tests scripts
```

Frontend, from `frontend/` (Node from `.nvmrc`):

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Commit messages

- English, imperative mood, one line under about 72 characters: `Add the health endpoint`.
- Optional body explaining *why*, wrapped at about 72 characters.
- No AI co-author trailers.

## Decisions

Any choice that changes the architecture, adds a service or rules something out gets a short record in
[docs/decisions/](docs/decisions/), numbered in order. A reversed decision is marked *superseded*, not
deleted.

## Secrets

Real keys go in `backend/.env` (ignored by git). Only `.env.example` files with placeholder values are
committed. If a secret is ever committed, revoke it first, then clean the history.
