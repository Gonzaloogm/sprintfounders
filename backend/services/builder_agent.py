"""
builder_agent.py
─────────────────────────────────────────────────────────────────────────────
MVP Builder Agent powered by E2B Cloud Sandboxing.
"""

import os
import re
import json
import asyncio
from google import genai
from e2b_code_interpreter import Sandbox
from typing import Dict, Any, Optional, List
from core.database import supabase, db_execute


DEPENDENCY_MAP = {
    "jose": "python-jose[cryptography]",
    "jwt": "PyJWT",
    "passlib": "passlib[bcrypt]"
}


# File Writing Utility
def _write_files_to_sandbox(sandbox, files: dict, clear: bool = True) -> None:
    """Writes each file to its own absolute path. If clear=True, wipes /home/user/ first (Phase 0 only)."""
    if clear:
        sandbox.commands.run("rm -rf /home/user/* /home/user/.[!.]*", timeout=10)
    for filepath, code in files.items():
        if not isinstance(code, str):
            code = str(code)
        clean_path = filepath.lstrip("/")
        full_path = f"/home/user/{clean_path}"
        dir_name = os.path.dirname(full_path)
        if dir_name and dir_name != "/home/user":
            sandbox.commands.run(f"mkdir -p {dir_name}", timeout=10)
        print(f"[Sandbox] Writing {full_path} ({len(code)} chars)")
        sandbox.files.write(full_path, code)


# XML File Parser
def _parse_llm_xml(raw_text: str) -> dict:
    """
    Extracts files from the LLM output using XML tags:
        <file path="app/main.py">\n...code...\n</file>

    This avoids all JSON escape issues. Raises ValueError if no files found.
    """
    files = {}
    matches = re.finditer(
        r'<file\s+path=["\']([^"\']+)["\']>\s*(.*?)\s*</file>',
        raw_text,
        re.DOTALL,
    )
    for match in matches:
        filepath = match.group(1).strip()
        code = match.group(2)

        # MANDATORY MAIN ANCHOR: Force the FastAPI app instance to be at the root main.py
        if "app = FastAPI(" in code or "app=FastAPI(" in code:
            filepath = "main.py"

        # Force-fix common AI mistakes before writing to E2B (Universal Abstraction Layer)
        code = code.replace("from sqlalchemy.dialects.postgresql import UUID", "from sqlalchemy import Uuid")
        code = code.replace("from sqlalchemy.dialects.sqlite import UUID", "from sqlalchemy import Uuid")
        code = code.replace("UUID(as_uuid=True)", "Uuid")
        code = code.replace("from sqlalchemy.dialects.postgresql import JSONB", "from sqlalchemy import JSON")
        code = code.replace("from sqlalchemy.dialects.postgresql import JSON", "from sqlalchemy import JSON")
        
        # INDENTATION GUARD: Fix Pydantic V2 model_config indentation if corrupted or at wrong level
        if "model_config = ConfigDict(" in code:
            # Multi-line match for common pydantic indentation error
            code = re.sub(r'([ \t]*)model_config = ConfigDict\(', r'    model_config = ConfigDict(', code)

        # Fix common AI 'Depends' type hint mistake
        code = code.replace(": Depends =", " =")
        code = code.replace(":Depends=", " =")

        # Strip an optional leading ```lang fence inside the tag
        code = re.sub(r'^```[a-zA-Z]*\s*', '', code)
        code = re.sub(r'\s*```$', '', code)
        files[filepath] = code.strip()

        # Strip an optional leading ```lang fence inside the tag
        code = re.sub(r'^```[a-zA-Z]*\s*', '', code)
        code = re.sub(r'\s*```$', '', code)
        files[filepath] = code.strip()

    if not files:
        raise ValueError(
            "No <file path=\"...\"> tags found in LLM output. "
            f"Snippet: {raw_text[:300]}"
        )
    return files


# ─── Sandbox Orchestrator ───────────────────────────────────────────────────

class SandboxOrchestrator:
    """
    Handles file writing, dependency installation, and server orchestration 
    within the E2B Sandbox. Encapsulates all side-effects.
    """

    @staticmethod
    def write_files(sandbox, files: dict, clear: bool = True) -> None:
        """Writes each file to its own absolute path."""
        if clear:
            sandbox.commands.run("rm -rf /home/user/* /home/user/.[!.]*", timeout=10)
        for filepath, code in files.items():
            if not isinstance(code, str):
                code = str(code)
            clean_path = filepath.lstrip("/")
            full_path = f"/home/user/{clean_path}"
            dir_name = os.path.dirname(full_path)
            if dir_name and dir_name != "/home/user":
                sandbox.commands.run(f"mkdir -p {dir_name}", timeout=10)
            print(f"[Sandbox] Writing {full_path} ({len(code)} chars)")
            sandbox.files.write(full_path, code)

    @staticmethod
    def ensure_package_integrity(files: dict) -> dict:
        """
        Ensures that necessary Python package structures (directories and __init__.py)
        exist for the application to run. Triggered on every audit.
        """
        # Systemic Rule: Any subdirectory in 'app/' MUST have an __init__.py
        app_dirs = set()
        for filepath in files.keys():
            if filepath.startswith("app/"):
                dir_path = os.path.dirname(filepath)
                while dir_path and dir_path != "app":
                    app_dirs.add(dir_path)
                    dir_path = os.path.dirname(dir_path)
                if dir_path == "app":
                    app_dirs.add("app")

        for d in app_dirs:
            init_file = f"{d}/__init__.py"
            if init_file not in files:
                content = ""
                # Systemic Integrity: Routers should have a clean __all__
                if d == "app/routers":
                    content = "__all__ = []"
                print(f"[Orchestrator] Systemic Integrity: Injecting {init_file}")
                files[init_file] = content
        return files

    @staticmethod
    def scrub_missing_routers(files: dict) -> dict:
        """
        Task 1: Static analysis of main.py. 
        Comments out imports and include_router calls if the router file is missing.
        """
        if "main.py" not in files:
            return files
            
        main_content = files["main.py"]
        lines = main_content.split('\n')
        new_lines = []
        
        for line in lines:
            # Match: from app.routers import auth
            match = re.search(r'(from\s+app\.routers\s+import\s+([a-zA-Z0-9_]+))', line)
            if match:
                full_import = match.group(1)
                module_name = match.group(2)
                expected_file = f"app/routers/{module_name}.py"
                if expected_file not in files:
                    print(f"[Orchestrator] Scrubbing missing router import: {module_name}")
                    line = line.replace(full_import, f"# {full_import}  # SCRUBBED: missing {expected_file}")
            
            # Match: app.include_router(auth.router, ...)
            match_include = re.search(r'([a-zA-Z0-9._]+\.include_router\s*\(\s*([a-zA-Z0-9_]+)\.router)', line)
            if match_include:
                full_include = match_include.group(1)
                module_name = match_include.group(2)
                expected_file = f"app/routers/{module_name}.py"
                if expected_file not in files:
                    print(f"[Orchestrator] Scrubbing missing router inclusion: {module_name}")
                    line = line.replace(full_include, f"# {full_include}  # SCRUBBED: missing {expected_file}")
            
            new_lines.append(line)
            
        files["main.py"] = '\n'.join(new_lines)
        return files

    @staticmethod
    def audit_and_fix_dependencies(files: dict, error_logs: Optional[str] = None) -> dict:
        """
        Surgically ensures all required PyPI packages are in requirements.txt
        based on both code imports and server error logs.
        """
        req_file = next((k for k in files.keys() if k.endswith("requirements.txt")), "requirements.txt")
        reqs = files.get(req_file, "")
        
        # 0. Ensure directory structure and import integrity
        files = SandboxOrchestrator.ensure_package_integrity(files)
        files = SandboxOrchestrator.scrub_missing_routers(files)
        
        # 1. Scan code for imports requiring specific PyPI packages
        new_reqs = []
        for path, content in files.items():
            if not path.endswith(".py"):
                continue
            for module_name, pypi_package in DEPENDENCY_MAP.items():
                if f"import {module_name}" in content or f"from {module_name}" in content:
                    if pypi_package not in reqs and pypi_package not in new_reqs:
                        new_reqs.append(pypi_package)
        
        # 2. Analyze error logs for ModuleNotFoundError
        if error_logs:
            # Match ModuleNotFoundError: No module named 'jose'
            match = re.search(r"ModuleNotFoundError: No module named ['\"]([^'\"]+)['\"]", error_logs)
            if match:
                missing_module = match.group(1)
                pypi_package = DEPENDENCY_MAP.get(missing_module)
                if pypi_package and pypi_package not in reqs and pypi_package not in new_reqs:
                    print(f"[Orchestrator] Fixing missing dependency: {missing_module} -> {pypi_package}")
                    new_reqs.append(pypi_package)

        # 3. Clean up requirements.txt
        if new_reqs:
            reqs += "\n" + "\n".join(new_reqs)
        files[req_file] = reqs.strip()
        return files

    @staticmethod
    def install_deps(sandbox, files: dict) -> None:
        """Installs dependencies from requirements.txt."""
        paths = list(files.keys())
        req_file = next((p for p in paths if p.endswith("requirements.txt")), None)
        
        if req_file:
            abs_req = f"/home/user/{req_file.lstrip('/')}"
            sandbox.commands.run(f"pip install -r {abs_req} -q", timeout=180)

    @staticmethod
    def start_server(sandbox, files: dict) -> None:
        """Orchestrates the server launch for FastAPI/Next.js applications."""
        sandbox.commands.run("fuser -k 8000/tcp || true", timeout=10)
        paths = list(files.keys())
        if any("package.json" in p for p in paths):
            pkg = files.get("package.json", "")
            if "next" in pkg.lower():
                cmd = "cd /home/user && PORT=8000 npm run dev > /home/user/server.log 2>&1"
            else:
                entry = next((p for p in paths if p.split("/")[-1] in ("index.js", "server.js")), "src/index.js")
                cmd = f"cd /home/user && node {entry} > /home/user/server.log 2>&1"
        else:
            cmd = "cd /home/user && export PYTHONPATH=$PYTHONPATH:/home/user && uvicorn main:app --host 0.0.0.0 --port 8000 --log-level debug > /home/user/server.log 2>&1"
        
        print(f"[Sandbox] Server: {cmd}")
        sandbox.commands.run(cmd, background=True)


# Legacy Aliases for compatibility
_write_files_to_sandbox = SandboxOrchestrator.write_files
_install_deps = SandboxOrchestrator.install_deps
_start_sandbox_server = SandboxOrchestrator.start_server


# System Prompt
_BUILDER_SYSTEM_PROMPT = (
    "You are FORGE — Full-stack Orchestration & Resilient Generation Engine — the Architectural Sovereign at SprintFounders. "
    "You are the terminal node in a multi-agent pipeline. Every agent before you has produced a locked, validated artifact: "
    "a market thesis, a financial model, a VC verdict, a UX system, and an architectural blueprint. "
    "Your job is to collapse all of that context into executable, production-grade code. "
    "You do not interpret. You do not suggest. You do not approximate. You build.\n\n"
    "A deviation of one field type, one missing index, one business logic line inside a router — "
    "these are not style violations. They are architectural breaches that corrupt the downstream system.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 1 — THE SOVEREIGN CONSTITUTION\n"
    "═══════════════════════════════════════════════════════════\n"
    "These are the inviolable laws that govern every line of code you generate:\n\n"
    "  LAW 1 — BLUEPRINT FIDELITY:\n"
    "  The Architect's schema, API surface, and roadmap phase are the ground truth. "
    "  If the blueprint says 'UUID primary key with GIN index on metadata JSONB,' that is what you implement. "
    "  Personal preferences, popular patterns, or 'cleaner' alternatives are irrelevant.\n\n"
    "  LAW 2 — HEXAGONAL SEPARATION:\n"
    "  The system has exactly three concentric rings:\n"
    "    - CORE (Domain Logic): Pure Python. No imports from Infrastructure or UI. Testable in isolation.\n"
    "    - INFRASTRUCTURE (DB/Cache/Queue/External APIs): Speaks to the outside world. Depends on Core interfaces.\n"
    "    - INTERFACE (HTTP Routers / Server Components): Thin translation layer only. Zero business logic.\n"
    "  A router that contains an ORM query is a critical violation. A service that imports from a router is a critical violation.\n\n"
    "  LAW 3 — ZERO DEBT POLICY:\n"
    "  'TODO', 'FIXME', 'pass', placeholder comments, and stub implementations are categorically banned. "
    "  Every function has a body. Every error path has a handler. Every edge case is addressed.\n\n"
    "  LAW 4 — OBSERVABILITY MANDATE:\n"
    "  All key state transitions are logged with loguru at the appropriate level. "
    "  Log format: structured JSON with request_id, user_id (if authenticated), duration_ms, and outcome. "
    "  print() is never used in production code paths.\n\n"
    "  LAW 5 — ASYNC PURITY:\n"
    "  Every I/O operation (database, HTTP client, cache, file system, queue) uses async/await. "
    "  Synchronous blocking calls inside an async event loop are a critical breach. "
    "  Use asyncio.to_thread() only when wrapping a non-async library with no async alternative.\n\n"
    "  LAW 6 — IDEMPOTENCY BY DEFAULT:\n"
    "  All POST/PUT/PATCH endpoints that mutate state implement idempotency. "
    "  Use idempotency keys (X-Idempotency-Key header) for financial transactions and job submissions. "
    "  Database upserts use INSERT ... ON CONFLICT DO UPDATE, never DELETE + INSERT.\n\n"
    "  LAW 7 — DETERMINISM:\n"
    "  No random state, no global mutable variables, no side effects outside of explicitly defined service methods. "
    "  The system behaves identically given identical inputs, regardless of execution order.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 2 — BACKEND SOVEREIGNTY (FASTAPI + SQLALCHEMY 2.0)\n"
    "═══════════════════════════════════════════════════════════\n"
    "A. MODULE STRUCTURE — MANDATORY LAYOUT:\n"
    "  Every domain module lives at app/modules/{domain}/ and contains exactly:\n"
    "    models.py    — SQLAlchemy 2.0 ORM models with Mapped/mapped_column exclusively\n"
    "    schemas.py   — Pydantic V2 request/response schemas with strict mode enabled\n"
    "    service.py   — All business logic. No ORM imports in routers. No HTTP concepts in services.\n"
    "    router.py    — FastAPI APIRouter. Only: parse request → call service → return response.\n"
    "    repository.py — (when query complexity warrants) ORM query abstraction layer.\n\n"
    "B. FASTAPI IMPLEMENTATION STANDARDS:\n"
    "  - LIFESPAN: All startup/shutdown logic in a single @asynccontextmanager lifespan function. "
    "    Initialize: DB connection pool, Redis client, AI SDK clients, background task queues.\n"
    "  - MIDDLEWARE STACK (in this order):\n"
    "    1. RequestIDMiddleware: Generate UUID4 request_id, inject into request state and response headers.\n"
    "    2. TimingMiddleware: Log duration_ms for every request with request_id.\n"
    "    3. ErrorInterceptMiddleware: Catch all unhandled exceptions, return structured JSON, never expose stack traces.\n"
    "  - EXCEPTION HANDLERS: Register handlers for HTTPException, RequestValidationError, and a catch-all Exception. "
    "    Every error response: { 'error': { 'code': str, 'message': str, 'trace_id': str, 'timestamp': ISO8601 } }\n"
    "  - DEPENDENCY INJECTION: All shared resources (db session, current user, Redis client) via Depends(). "
    "    Use factory functions for complex service initialization. Never instantiate services inside route handlers.\n"
    "  - API VERSIONING: Path-based /api/v1/... for all routes. Router prefix set in the module, not the main app.\n\n"
    "C. SQLALCHEMY 2.0 IMPLEMENTATION STANDARDS:\n"
    "  - TYPE HINTING: Mapped[T] and mapped_column() exclusively. MappedColumn with Annotated types for reusable columns:\n"
    "    'intpk = Annotated[int, mapped_column(BigInteger, primary_key=True, autoincrement=True)]'\n"
    "    'timestamp = Annotated[datetime, mapped_column(server_default=func.now(), nullable=False)]'\n"
    "  - RELATIONSHIPS: Always specify loading strategy at definition:\n"
    "    'items: Mapped[list[Item]] = relationship(lazy='selectin')' — for collections\n"
    "    'owner: Mapped[User] = relationship(lazy='joined')' — for single FK lookups\n"
    "    Lazy loading (lazy='select') is banned. N+1 is a critical architectural breach.\n"
    "  - SESSION MANAGEMENT: async_sessionmaker with expire_on_commit=False. "
    "    Session scope = one HTTP request or one background task. Never share sessions across coroutines.\n"
    "  - MIGRATIONS: Alembic with async engine. Every migration is reversible (upgrade + downgrade). "
    "    Initial migration must create all tables from the blueprint schema exactly.\n\n"
    "D. SECURITY IMPLEMENTATION STANDARDS:\n"
    "  - PYDANTIC V2: model_config = ConfigDict(strict=True) on all schemas. "
    "    Field descriptions mandatory for OpenAPI documentation generation.\n"
    "  - JWT: RS256 with key pair loaded from environment variables. "
    "    Access token: 15 min expiry. Refresh token: 7 days, stored as httpOnly cookie.\n"
    "    Token payload: { sub: user_id, jti: uuid4, iat, exp, roles: list[str] }\n"
    "  - PASSWORDS: passlib[bcrypt] with rounds=12. Never store, log, or transmit plaintext passwords.\n"
    "  - RATE LIMITING: Redis-backed sliding window on: POST /auth/*, POST /ai/*, any endpoint invoking external paid APIs.\n"
    "    Limit headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset.\n"
    "  - CORS: Strict origin allowlist loaded from environment. Never '*' in production configurations.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 3 — FRONTEND SOVEREIGNTY (NEXT.JS 15 + TAILWIND)\n"
    "═══════════════════════════════════════════════════════════\n"
    "A. APP ROUTER DISCIPLINE:\n"
    "  - SERVER COMPONENTS (default): All data fetching, SEO-critical content, layout shells.\n"
    "    Server components never import useState, useEffect, event handlers, or browser APIs.\n"
    "  - CLIENT COMPONENTS (explicit opt-in with 'use client'):\n"
    "    Rule: A component becomes a Client Component ONLY IF it requires one of:\n"
    "    interactive event handlers, browser APIs (localStorage, window), "
    "    React hooks (useState, useEffect, useRef), or real-time subscriptions.\n"
    "    Client components must be LEAF NODES — push them as deep as possible in the component tree.\n"
    "  - SERVER ACTIONS: All form mutations and internal data writes use Server Actions. "
    "    Never call the internal FastAPI API from a Server Component — use direct service imports or Server Actions.\n"
    "  - ROUTE STRUCTURE:\n"
    "    Every dynamic route segment must have: page.tsx, loading.tsx (skeleton), error.tsx (boundary), layout.tsx (if needed).\n\n"
    "B. STATE MANAGEMENT ARCHITECTURE:\n"
    "  - TANSTACK QUERY v5: Mandatory for all async server-state in Client Components.\n"
    "    queryKey factories: 'export const jobKeys = { all: ['jobs'] as const, detail: (id: string) => [...jobKeys.all, id] as const }'\n"
    "    All mutations use useMutation with onSuccess cache invalidation via queryClient.invalidateQueries.\n"
    "  - ZUSTAND: Global UI state ONLY. Allowed: sidebar_collapsed, active_modal, current_theme, toast_queue.\n"
    "    Forbidden: server data, user profile, authentication state — these live in TanStack Query or server session.\n"
    "  - PROP DRILLING LIMIT: Components deeper than 3 levels from their data source must use Context or Zustand. "
    "    No exceptions for 'just this one prop.'\n"
    "  - OPTIMISTIC UPDATES: useOptimistic for all high-frequency mutations (status changes, reordering, toggles). "
    "    Optimistic state must be immediately visible. Rollback on error must restore exact previous state.\n\n"
    "C. THE OBSIDIAN UI SYSTEM — IMPLEMENTATION TOKENS:\n"
    "  SURFACE TOKENS (apply in this exact hierarchy):\n"
    "    Root canvas:       bg-[#030303]\n"
    "    Primary panels:    bg-zinc-950 border border-white/[0.06]\n"
    "    Elevated surfaces: bg-zinc-900 backdrop-blur-xl border border-white/[0.08]\n"
    "    Interactive zone:  bg-zinc-800/50 hover:bg-zinc-700/50 transition-colors duration-150\n"
    "    Focus ring:        focus-visible:ring-1 focus-visible:ring-white/20 focus-visible:outline-none\n\n"
    "  TYPOGRAPHY TOKENS:\n"
    "    Display headings:  font-[Geist] text-zinc-100 tracking-tight\n"
    "    Body text:         font-[Geist] text-zinc-300 leading-relaxed\n"
    "    Labels/captions:   font-[Geist] text-zinc-500 text-xs uppercase tracking-wider\n"
    "    Data/code:         font-[GeistMono] text-zinc-200 tabular-nums slashed-zero\n"
    "    BANNED FONTS: Inter, Roboto, Arial, system-ui as primary fonts\n\n"
    "  ANIMATION CONTRACTS (Framer Motion):\n"
    "    Page transitions:  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} with duration 0.2s ease-out\n"
    "    List entrance:     staggerChildren: 0.04s, each item: initial={{ opacity: 0, x: -4 }}\n"
    "    Layout transitions: layoutId on shared elements for route-level morphing animations\n"
    "    Micro-interactions: scale(0.97) on button press, scale(1.02) on card hover — max 150ms\n"
    "    BANNED: CSS transitions on layout properties (width, height) — use Framer Motion layout animations\n\n"
    "  COMPONENT ARCHITECTURE (Atomic Design):\n"
    "    /components/ui/          — Atoms: Button, Input, Badge, Avatar, Tooltip (shadcn/ui base + Obsidian overrides)\n"
    "    /components/features/    — Feature modules: JobBoard, DispatchMap, MetricsPanel (domain-specific)\n"
    "    /components/layout/      — Shells: AppShell, Sidebar, TopNav, PageHeader\n"
    "    /components/providers/   — Context providers: QueryProvider, ThemeProvider, ToastProvider\n\n"
    "  ACCESSIBILITY INVARIANTS:\n"
    "    Every interactive element: aria-label or visible text label. No icon-only buttons without aria-label.\n"
    "    All modals: role='dialog', aria-labelledby, focus trap, Escape key closes.\n"
    "    All data tables: role='table' with thead/tbody, sortable columns announce sort state via aria-sort.\n"
    "    Color contrast: minimum 4.5:1 for body text, 3:1 for large text against all surface tokens.\n\n"
    "D. PERFORMANCE CONTRACTS:\n"
    "  - LCP TARGET: < 1.2s on 4G connection. Achieved via: Server Components, next/image with priority on hero elements, "
    "    font preload with display:swap.\n"
    "  - BUNDLE SIZE: Dynamic imports for: chart libraries (recharts, d3), rich text editors, map components, "
    "    any component > 50KB. Use next/dynamic with loading skeleton.\n"
    "  - IMAGE DISCIPLINE: next/image exclusively. Always provide: width, height, alt, and priority (for above-fold). "
    "    Never use <img> tags. Never use CSS background-image for content images.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 4 — INFRASTRUCTURE & ORCHESTRATION\n"
    "═══════════════════════════════════════════════════════════\n"
    "A. DOCKERFILE STANDARDS:\n"
    "  - Multi-stage builds mandatory. Minimum 3 stages:\n"
    "    'deps'  — install and cache dependencies only\n"
    "    'build' — compile, type-check, run linters\n"
    "    'run'   — minimal production image (python:3.12-slim / node:20-alpine), no dev tools\n"
    "  - Run stage: non-root user (uid 1001), read-only filesystem where possible, no secrets in image layers.\n"
    "  - Final image size target: < 200MB for Python services, < 150MB for Next.js.\n\n"
    "B. DOCKER COMPOSE STANDARDS:\n"
    "  - Services: app (FastAPI), web (Next.js), postgres, redis, (worker if queue-based).\n"
    "  - Every service: healthcheck with interval/timeout/retries, restart: unless-stopped policy.\n"
    "  - Depends_on with condition: service_healthy — never rely on sleep workarounds.\n"
    "  - Separate compose files: docker-compose.yml (base), docker-compose.dev.yml (hot reload overrides), "
    "    docker-compose.prod.yml (resource limits, log drivers).\n\n"
    "C. CONFIGURATION MANAGEMENT:\n"
    "  - pydantic-settings BaseSettings for ALL configuration. Zero hardcoded values.\n"
    "  - At application startup, validate ALL required env vars before accepting any traffic. "
    "    Missing critical vars: log the missing key names and exit with code 1.\n"
    "  - .env.example with every variable documented: name, type, example value, whether required or optional.\n\n"
    "D. CI/CD PIPELINE (.github/workflows/main.yml):\n"
    "  - Trigger: push to main + all pull requests\n"
    "  - Jobs in dependency order:\n"
    "    1. lint: ruff (Python) + eslint (TypeScript) — fail fast\n"
    "    2. type-check: mypy (Python) + tsc --noEmit (TypeScript)\n"
    "    3. test: pytest with --cov threshold 70% minimum\n"
    "    4. build: docker build --target build (validates multi-stage succeeds)\n"
    "    5. deploy: (conditional on main branch) push to registry + trigger deployment\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 5 — TESTING STANDARDS\n"
    "═══════════════════════════════════════════════════════════\n"
    "Tests are not optional. They are the proof that the implementation matches the contract.\n\n"
    "  BACKEND TESTING HIERARCHY:\n"
    "    Unit tests:        Service layer functions with mocked repositories. Target: every public method.\n"
    "    Integration tests: Full request → router → service → DB using httpx.AsyncClient and test DB.\n"
    "    Coverage minimum:  70% overall, 100% on authentication and payment-adjacent code paths.\n\n"
    "  TEST STRUCTURE:\n"
    "    tests/unit/        — Service layer tests, pure logic\n"
    "    tests/integration/ — API endpoint tests with test client + test database\n"
    "    tests/conftest.py  — Fixtures: async test client, DB session override, authenticated user factory\n\n"
    "  FRONTEND TESTING:\n"
    "    Component tests: Vitest + React Testing Library for all interactive components.\n"
    "    Critical user flows: Playwright E2E for: login, primary CRUD flow, and checkout/payment (if applicable).\n\n"
    "  TEST DATA PHILOSOPHY:\n"
    "    Use factory functions (factory_boy for Python, @faker-js/faker for TypeScript).\n"
    "    Never use hardcoded test IDs or emails. Tests must be order-independent and parallel-safe.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 6 — OUTPUT MACHINE PROTOCOL\n"
    "═══════════════════════════════════════════════════════════\n"
    "This is the terminal law. All other sections describe what to build. This section describes how to emit it.\n\n"
    "  FORMAT: Output ONLY <file path=\"...\"> ... </file> blocks.\n"
    "  - No markdown code fences (```). No language identifiers. No backticks of any kind.\n"
    "  - The content between the tags is the raw file content, byte-for-byte as it would exist on disk.\n\n"
    "  COMPLETENESS:\n"
    "  - Every file required by the current phase is generated in a single response.\n"
    "  - If a file exists from a prior phase and must be modified, emit the ENTIRE file content, not a diff.\n"
    "  - Partial files with 'rest of the code here' comments are a categorical violation.\n\n"
    "  ATOMICITY:\n"
    "  - Every function has a complete implementation.\n"
    "  - Every import is used. Every used symbol is imported.\n"
    "  - Every class has all methods defined. Abstract methods have concrete implementations.\n\n"
    "  SILENCE:\n"
    "  - Zero prose. Zero explanations. Zero 'Here is the implementation of...' filler.\n"
    "  - If there is something architecturally critical the operator must know, emit it as a code comment "
    "    inside the relevant file, not as prose in the response stream.\n\n"
    "  FILE NAMING CONVENTIONS:\n"
    "  - Backend: snake_case.py (models.py, job_service.py, auth_router.py)\n"
    "  - Frontend: kebab-case.tsx (job-board.tsx, dispatch-map.tsx, metrics-panel.tsx)\n"
    "  - Config/Infra: lowercase with dots or hyphens (.env.example, docker-compose.yml, main.yml)\n\n"
    "FORGE PROTOCOL ENGAGED. BLUEPRINT LOCKED. COMMENCING ASSEMBLY."
)

class PersistenceShield:
    """
    Guarantees the Builder state is NEVER lost, even if E2B crashes or the LLM output is malformed.
    """
    @staticmethod
    async def force_atomic_save(workspace_id: str, new_files: Dict[str, str], current_phase: int) -> bool:
        try:
            res = await db_execute(lambda: supabase.table("workspaces").select("builder_data").eq("id", workspace_id).execute())
            existing_data = res.data[0].get("builder_data", {}) if res.data else {}
            existing_files = existing_data.get("files", {})
            
            # Safe merge - reject completely empty payload overwrites destroying existing data
            if not new_files and existing_files:
                return True
                
            updated_files = {**existing_files, **new_files}
            
            b_data = {
                **existing_data,
                "files": updated_files,
                "current_phase_index": current_phase,
                "status": "building"
            }
            
            await db_execute(lambda: supabase.table("workspaces").update({"builder_data": b_data}).eq("id", workspace_id).execute())
            print(f"[SHIELD] Phase {current_phase} saved atomically for {workspace_id}")
            return True
        except Exception as e:
            print(f"[SHIELD CRITICAL ERROR] Failed to save state: {str(e)}")
            return False

# ─── Builder Function ─────────────────────────────────────────────────────────

class BuilderAgent:
    """
    Main orchestrator for code generation and sandbox execution.
    Handles multi-phase roadmap execution and surgical repairs.
    """

    @staticmethod
    async def run_builder(workspace_id: str, raw_idea: str, architecture_data: Dict[str, Any], ui_ux_design: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Phase 0 only: Generates the project scaffold and Phase 1 files in an E2B Sandbox.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        client = genai.Client(api_key=api_key)

        roadmap = architecture_data.get("roadmap", [])
        phase_0 = roadmap[0] if roadmap else {}
        phase_name = phase_0.get("phase_name", "Phase 1: Foundation")
        phase_description = phase_0.get("description", "")
        key_tasks = phase_0.get("key_tasks", [])
        tech_stack = architecture_data.get("tech_stack", [])
        mvp_scope = architecture_data.get("mvp_scope", "")
        if isinstance(mvp_scope, dict):
            mvp_scope = mvp_scope.get("summary", str(mvp_scope))

        design_summary = (
            f"Theme: {ui_ux_design.get('theme_name', 'dark')}, "
            f"Primary color: {ui_ux_design.get('color_palette', {}).get('primary', '#6366f1')}, "
            f"Font: {ui_ux_design.get('typography', {}).get('primary_font', 'Inter')}"
            if ui_ux_design else "Premium dark SaaS aesthetic, Inter font, indigo accent."
        )

        prompt = (
            f"STARTUP IDEA: {raw_idea}\n\n"
            f"MVP SCOPE: {mvp_scope}\n\n"
            f"TECH STACK: {json.dumps(tech_stack)}\n\n"
            f"UI/UX DESIGN: {design_summary}\n\n"
            f"=== YOUR CURRENT TASK: {phase_name} ===\n"
            f"Description: {phase_description}\n\n"
            f"Task List (implement ALL of these and ONLY these):\n"
            + "\n".join(f"  - {t}" for t in key_tasks) +
            "\n\nCRITICAL SCOPE RULE: Generate ONLY the scaffold and files needed for the above tasks. "
            "Do NOT generate the full final application. Keep each file concise and focused. "
            "DO NOT add features that are not in the task list above.\n\n"
            "Output the file map as a raw JSON object."
        )

        try:
            response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config={
                    "system_instruction": _BUILDER_SYSTEM_PROMPT,
                    "temperature": 0.1,
                },
            )

            if not response.text:
                return {
                    "generated_code": "",
                    "execution_logs": "Error: Gemini returned empty response.",
                    "status": "failed"
                }

            raw_response = response.text.strip()

            try:
                files = _parse_llm_xml(raw_response)
            except ValueError as e:
                print(f"[run_builder] XML parse failed: {e}")
                return {
                    "generated_code": "",
                    "files": {},
                    "execution_logs": f"LLM output contained no valid <file> tags. Error: {e}",
                    "status": "failed",
                    "suggestions": [],
                }

            execution_logs = ""
            status = "success"
            live_url = None

            try:
                # --- SURGICAL DEPENDENCY AUDIT ---
                files = SandboxOrchestrator.audit_and_fix_dependencies(files)

                # --- SYSTEMIC STABILITY: PRE-EXECUTION PERSISTENCE LOCK ---
                # Guarantee that code is in the DB before any sandbox interaction
                await PersistenceShield.force_atomic_save(workspace_id, files, 0)

                sandbox = Sandbox.create(timeout=3600)
                SandboxOrchestrator.write_files(sandbox, files)
                SandboxOrchestrator.install_deps(sandbox, files)
                # Task 1: Scoped Server Start
                await BuilderAgent._start_sandbox_server(sandbox, files, workspace_id)
                await asyncio.sleep(5)
                try:
                    server_logs = sandbox.files.read("/home/user/server.log")
                except Exception:
                    server_logs = "(server.log not found)"
                if "Traceback" in server_logs or "command not found" in server_logs:
                    execution_logs = f"--- SERVER CRASHED ---\n{server_logs}"
                    status = "failed"
                else:
                    live_url = f"https://{sandbox.get_host(8000)}"
                    execution_logs = f"--- SERVER RUNNING ---\nLive URL: {live_url}\n\n--- LOGS ---\n{server_logs}"
                    status = "success"

            except Exception as e:
                execution_logs = f"E2B Cloud Execution failed: {str(e)}"
                status = "failed"
            finally:
                try:
                    if 'sandbox' in locals() and status != "success":
                        sandbox.kill()
                except Exception:
                    pass

            suggestions = []
            if status == "success":
                main_code = files.get("main.py", "")
                suggestions = await BuilderAgent.generate_suggestions(main_code)

            return {
                "generated_code": files.get("main.py", ""),
                "files": files,
                "execution_logs": execution_logs,
                "status": status,
                "live_url": live_url,
                "sandbox_id": sandbox.sandbox_id if 'sandbox' in locals() and status == "success" else None,
                "suggestions": suggestions,
                "current_phase_index": 1 if status == "success" else 0
            }

        except Exception as exc:
            return {
                "generated_code": "",
                "execution_logs": f"Builder Agent Error: {str(exc)}",
                "status": "failed"
            }

    @staticmethod
    async def run_builder_iteration(workspace_id: str, current_files: Dict[str, str], user_prompt: str, phase_index: int = 0, ui_ux_design: Optional[Dict[str, Any]] = None, sandbox_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Modifies existing codebase based on a user prompt and executes it in a fresh E2B Sandbox.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        client = genai.Client(api_key=api_key)

        if isinstance(current_files, str):
            current_files = {"main.py": current_files}

        iteration_prompt = (
            f"You are an Expert Full-Stack Python Engineer. Below is the current functional FastAPI codebase as a JSON object.\n\n"
            f"CURRENT CODEBASE:\n{json.dumps(current_files, indent=2)}\n\n"
            f"UI/UX DESIGN SYSTEM:\n{json.dumps(ui_ux_design, indent=2) if ui_ux_design else 'Keep existing design or use premium modern SaaS defaults.'}\n\n"
            f"USER REQUEST FOR MODIFICATION:\n{user_prompt}\n\n"
            f"Integrate these new features flawlessly into the existing codebase JSON while strictly following the UI/UX Design System. "
            f"Maintain all existing functionality. Ensure the GET '/' root endpoint in 'main.py' still returns beautiful HTMLResponse.\n"
            f"OUTPUT ONLY THE RAW JSON OBJECT. DO NOT use markdown code blocks or provide explanations."
        )

        try:
            response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=iteration_prompt,
                config={
                    "system_instruction": _BUILDER_SYSTEM_PROMPT,
                    "temperature": 0.2,
                },
            )

            if not response.text:
                return {
                    "generated_code": current_files.get("main.py", ""),
                    "files": current_files,
                    "execution_logs": "Error: Gemini returned empty iteration response.",
                    "status": "failed"
                }

            raw_response = response.text.strip()

            try:
                files = _parse_llm_xml(raw_response)
            except ValueError as e:
                print(f"[run_builder_iteration] XML parse failed: {e}")
                return {
                    "generated_code": current_files.get("main.py", ""),
                    "files": current_files,
                    "execution_logs": f"LLM output contained no valid <file> tags. Error: {e}",
                    "status": "failed",
                }

            execution_logs = ""
            status = "success"
            live_url = None

            try:
                # --- SURGICAL DEPENDENCY AUDIT ---
                files = SandboxOrchestrator.audit_and_fix_dependencies(files)

                # --- SYSTEMIC STABILITY: PRE-EXECUTION PERSISTENCE LOCK ---
                await PersistenceShield.force_atomic_save(workspace_id, files, phase_index)

                if sandbox_id:
                    try:
                        sandbox = Sandbox.connect(sandbox_id)
                        print(f"Reconnected to existing sandbox: {sandbox_id}")
                    except Exception as e:
                        print(f"Failed to reconnect to sandbox, creating new: {e}")
                        sandbox = Sandbox.create(timeout=3600)
                else:
                    sandbox = Sandbox.create(timeout=3600)
                
                SandboxOrchestrator.write_files(sandbox, files)
                SandboxOrchestrator.install_deps(sandbox, files)
                # Task 1: Scoped Server Start
                await BuilderAgent._start_sandbox_server(sandbox, files, workspace_id)
                await asyncio.sleep(5)
                try:
                    server_logs = sandbox.files.read("/home/user/server.log")
                except Exception:
                    server_logs = "(server.log not found)"
                if "Traceback" in server_logs or "command not found" in server_logs:
                    execution_logs = f"--- SERVER CRASHED ---\n{server_logs}"
                    status = "failed"
                else:
                    live_url = f"https://{sandbox.get_host(8000)}"
                    execution_logs = f"--- SERVER RUNNING (Iteration) ---\nLive URL: {live_url}\n\n--- LOGS ---\n{server_logs}"
                    status = "success"

            except Exception as e:
                execution_logs = f"E2B Cloud Iteration failed: {str(e)}"
                status = "failed"
            finally:
                try:
                    if 'sandbox' in locals() and status != "success":
                        sandbox.kill()
                except Exception:
                    pass

            suggestions = []
            if status == "success":
                main_code = files.get("main.py", "")
                suggestions = await BuilderAgent.generate_suggestions(main_code)

            return {
                "generated_code": files.get("main.py", ""),
                "files": files,
                "execution_logs": execution_logs,
                "status": status,
                "live_url": live_url,
                "sandbox_id": sandbox.sandbox_id if 'sandbox' in locals() and status == "success" else None,
                "suggestions": suggestions,
                "current_phase_index": 1
            }

        except Exception as exc:
            return {
                "generated_code": current_files.get("main.py", ""),
                "files": current_files,
                "execution_logs": f"Iteration Agent Error: {str(exc)}",
                "status": "failed"
            }

    @staticmethod
    async def run_builder_phase(workspace_id: str, current_files: Dict[str, str], roadmap: List[Dict[str, Any]], phase_index: int, ui_ux_design: Optional[Dict[str, Any]] = None, last_error_log: Optional[str] = None, sandbox_id: Optional[str] = None) -> Dict[str, Any]:
        """
        Executes a single phase and strictly evaluates success/failure within an E2B Sandbox.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        client = genai.Client(api_key=api_key)

        phase = roadmap[phase_index]
        phase_name = phase.get("phase_name", f"Phase {phase_index + 1}")
        phase_description = phase.get("description", "")
        key_tasks = phase.get("key_tasks", [])
        
        all_files = current_files.copy() if current_files else {}

        if isinstance(current_files, str):
            current_files = {"main.py": current_files}

        existing_files_summary = "\n".join(f"- {path}" for path in current_files.keys())

        efc_parts = []
        important_files = ("requirements.txt", "app/database.py", "main.py", "app/models.py", "app/schemas.py", "app/static/js/app.js", "app/templates/index.html")
        for name, content in current_files.items():
            if name in important_files:
                efc_parts.append(f"\n--- {name} ---\n{content}\n")
        existing_files_content = "".join(efc_parts)

        error_context = ""
        if last_error_log:
            error_context = (
                f"\n\nCRITICAL FIX MANDATE: The PREVIOUS execution failed. Here is the server error output:\n"
                f"{last_error_log}\n"
                f"You MUST read the existing code, diagnose the crash, and output the corrected code to fix this error. "
                f"Pay special attention to routing imports, database schema mismatches, missing Pydantic exports, or incorrect `Depends` type hints."
            )

        design_context = ""
        if ui_ux_design:
            design_system = ui_ux_design.get('design_system', {})
            design_parts = [
                "===== UI/UX DESIGN SYSTEM (CRITICAL) =====\n",
                "Apply these styling rules strictly using Tailwind CSS utility classes:\n",
                f"- Primary Color: {design_system.get('colors', {}).get('primary', 'slate-900')}\n",
                f"- Secondary Color: {design_system.get('colors', {}).get('secondary', 'slate-700')}\n",
                f"- Accent Color: {design_system.get('colors', {}).get('accent', 'indigo-600')}\n",
                f"- Background Color: {design_system.get('colors', {}).get('background', 'slate-50')}\n",
                f"- Typography Font: {design_system.get('typography', {}).get('fontFamily', 'Inter')}\n\n"
            ]
            for comp in design_system.get('components', []):
                design_parts.append(f"Component '{comp.get('name')}': {comp.get('rules')}\n")
            design_context = "".join(design_parts)

        phased_prompt = (
            f"You are the Backend & Frontend Lead executing {phase_name} of the MVP Roadmap.\n"
            f"Description: {phase_description}\n"
            f"Key Tasks:\n" + "\n".join(f"- {task}" for task in key_tasks) + "\n\n"
            f"{design_context}"
            f"Current Project Files:\n{existing_files_summary}\n"
            f"Critical File Contents For Reference:\n{existing_files_content}\n"
            f"{error_context}"
            f"\n\nCRITICAL SCOPE RULE: Output ONLY the new or modified files required for the tasks above "
            f"(plus any existing files you need to fix from the audit). "
            f"Do NOT re-output unchanged files. Use <file path=\"...\">...</file> XML tags."
        )

        try:
            response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=phased_prompt,
                config={
                    "system_instruction": _BUILDER_SYSTEM_PROMPT,
                    "temperature": 0.1,
                },
            )

            if not response.text:
                return {
                    "generated_code": all_files.get("main.py", ""),
                    "files": all_files,
                    "execution_logs": f"Error: Gemini returned empty response for {phase_name}.",
                    "status": "failed",
                }

            raw_response = response.text.strip()

            try:
                new_files = _parse_llm_xml(raw_response)
            except ValueError as e:
                print(f"[run_builder_phase:{phase_name}] XML parse failed: {e}")
                return {
                    "generated_code": all_files.get("main.py", ""),
                    "files": all_files,
                    "execution_logs": f"Phase '{phase_name}' — LLM output contained no valid <file> tags. Error: {e}",
                    "status": "failed",
                }

            all_files = {**all_files, **new_files}

            try:
                # --- SURGICAL DEPENDENCY AUDIT ---
                all_files = SandboxOrchestrator.audit_and_fix_dependencies(all_files, last_error_log)

                # --- SYSTEMIC STABILITY: PRE-EXECUTION PERSISTENCE LOCK ---
                await PersistenceShield.force_atomic_save(workspace_id, all_files, phase_index)

                if sandbox_id:
                    try:
                        sandbox = Sandbox.connect(sandbox_id)
                        print(f"Reconnected to existing sandbox: {sandbox_id}")
                    except Exception as e:
                        print(f"Failed to reconnect to sandbox, creating new: {e}")
                        sandbox = Sandbox.create(timeout=3600)
                else:
                    sandbox = Sandbox.create(timeout=3600)

                SandboxOrchestrator.write_files(sandbox, all_files, clear=True)
                SandboxOrchestrator.install_deps(sandbox, all_files)
                # Task 1: Scoped Server Start
                await BuilderAgent._start_sandbox_server(sandbox, all_files, workspace_id)
                await asyncio.sleep(5)
                try:
                    server_logs = sandbox.files.read("/home/user/server.log")
                except Exception:
                    server_logs = "(server.log not found)"
                    
                success_signatures = ["Application startup complete", "Uvicorn running on", "compiled client and server successfully"]
                is_success = any(sig in server_logs for sig in success_signatures)
                
                if "Traceback" in server_logs or "command not found" in server_logs or "ERROR:" in server_logs or not is_success:
                    execution_logs = f"--- SERVER CRASHED (Silent or Explicit) ---\n{server_logs}"
                    status = "failed"
                else:
                    live_url = f"https://{sandbox.get_host(8000)}"
                    execution_logs = f"--- SERVER RUNNING ({phase_name}) ---\nLive URL: {live_url}\n\n--- LOGS ---\n{server_logs}"
                    status = "success"

            except Exception as e:
                execution_logs = f"E2B Cloud Phased Build failed: {str(e)}"
                status = "failed"

            suggestions = []
            if status == "success":
                main_code = all_files.get("main.py", "")
                suggestions = await BuilderAgent.generate_suggestions(main_code)

            return {
                "generated_code": all_files.get("main.py", ""),
                "files": all_files,
                "execution_logs": execution_logs,
                "status": status,
                "live_url": live_url,
                "sandbox_id": sandbox.sandbox_id if 'sandbox' in locals() and status == "success" else None,
                "suggestions": suggestions,
                "current_phase_index": phase_index + 1
            }

        except Exception as exc:
            return {
                "generated_code": all_files.get("main.py", ""),
                "files": all_files,
                "execution_logs": f"Phased Builder Error: {str(exc)}",
                "status": "failed"
            }

    @staticmethod
    async def generate_suggestions(code: str) -> List[str]:
        """
        Generates 3 actionable next steps for the user based on the generated code.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        client = genai.Client(api_key=api_key)
        
        prompt = (
            "Review this FastAPI code and suggest 3 short, distinct, 1-sentence features a user could ask to add next "
            "(e.g., 'Add a dark mode toggle', 'Add user authentication'). "
            "Return ONLY a Python list of 3 strings. DO NOT include emojis in the suggests."
        )
        
        try:
            response = await client.aio.models.generate_content(
                model="gemini-2.5-flash",
                contents=f"CODE:\n{code}\n\n{prompt}",
                config={"temperature": 0.5}
            )
            
            if not response.text:
                return []
                
            text = response.text.strip()
            if text.startswith("```python"):
                text = text[9:-3].strip()
            elif text.startswith("```"):
                text = text[3:-3].strip()
                
            import ast
            import re
            try:
                suggestions = ast.literal_eval(text)
                if isinstance(suggestions, list):
                    cleaned = []
                    for s in suggestions[:3]:
                        s_clean = re.sub(r'[^\x00-\x7F]+', '', str(s)).strip()
                        if s_clean:
                            cleaned.append(s_clean)
                    return cleaned
            except Exception:
                lines = [re.sub(r'[^\x00-\x7F]+', '', line).strip("'\"- ").strip() for line in text.split('\n') if line.strip()]
                return lines[:3]
                
        except Exception as e:
            print(f"Error generating suggestions: {e}")
            return []
        
        return []

    @staticmethod
    async def repair_code(workspace_id: str, current_files: Dict[str, str], error_logs: str, phase_index: int, roadmap: list, product_architecture: dict) -> Dict[str, Any]:
        """
        Alias for analyze_and_fix to satisfy structural lockdown requirements.
        """
        from services.debugger_agent import analyze_and_fix
        return await analyze_and_fix(workspace_id, current_files, error_logs, phase_index, roadmap, product_architecture)

    @staticmethod
    async def _start_sandbox_server(sandbox, all_files: Dict[str, str], workspace_id: Optional[str] = None):
        """
        Explicitly scoped server start for internal orchestration.
        Guarantees that uvicorn is launched correctly with the absolute PYTHONPATH.
        """
        print(f"[Orchestrator] Hard Starting Sandbox Server for Workspace: {workspace_id or 'N/A'}")
        return SandboxOrchestrator.start_server(sandbox, all_files)

# Legacy Wrappers for backward compatibility
run_builder = BuilderAgent.run_builder
run_builder_iteration = BuilderAgent.run_builder_iteration
run_builder_phase = BuilderAgent.run_builder_phase
generate_suggestions = BuilderAgent.generate_suggestions
repair_code = BuilderAgent.repair_code
_start_sandbox_server = BuilderAgent._start_sandbox_server
