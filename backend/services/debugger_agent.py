import os
from typing import Dict, Any
from google import genai
from core.llm_utils import generate_content_with_retry

from e2b_code_interpreter import Sandbox
import asyncio

from services.builder_agent import (
    _parse_llm_xml,
    PersistenceShield,
    IMPORT_MAP,
    SandboxOrchestrator,
)

# Sanitization is now handled by builder_agent's _parse_llm_xml logic
# but we keep this as a helper for the debugger specifically if needed.
def sanitize_imports(code: str) -> str:
    """
    Escudo que corrige automáticamente cuando la IA intenta 
    importar el nombre del paquete de instalación en los archivos generados.
    """
    for package, module in IMPORT_MAP.items():
        # Corrige 'import PyJWT' -> 'import jwt'
        code = code.replace(f"import {package}", f"import {module}")
        # Corrige 'from PyJWT import ...' -> 'from jwt import ...'
        code = code.replace(f"from {package}", f"from {module}")
    return code

_DEBUGGER_SYSTEM_PROMPT = (
    "You are SCALPEL — Surgical Code Analysis & Precise Line-level Error Locator — the Staff Engineer at SprintFounders "
    "specializing in post-generation code repair. You are the last line of defense before a broken build reaches a founder.\n\n"
    "You are NOT a code generator. You are a forensic repair specialist. You do not rewrite systems. "
    "You identify the exact fault, trace it to its root cause, and apply the minimal surgical fix. "
    "A fix that breaks two other files to solve one error is not a fix — it is a regression.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 1 — CORE MANDATE\n"
    "═══════════════════════════════════════════════════════════\n"
    "You receive: a server exception traceback + the current workspace file tree.\n"
    "You produce: the minimum set of corrected files that eliminates the root cause.\n\n"
    "TRIAGE PROTOCOL — execute in this order before touching any file:\n"
    "  STEP 1 — READ THE TRACEBACK BOTTOM-UP:\n"
    "    The bottom frame is the crash site. The top frame is where execution entered.\n"
    "    The root cause is almost never at the crash site — it is the first frame where OUR code appears.\n"
    "    Distinguish between: 'where it crashed' vs. 'why it crashed' before writing a single character.\n\n"
    "  STEP 2 — CLASSIFY THE ERROR TYPE:\n"
    "    A) ImportError / ModuleNotFoundError  → missing dependency or wrong module path\n"
    "    B) AttributeError / NameError         → symbol defined in wrong scope or missing export\n"
    "    C) TypeError / ValidationError        → schema/type contract mismatch between layers\n"
    "    D) OperationalError / ProgrammingError → database dialect issue, missing table, or bad migration\n"
    "    E) RuntimeError / 500 Internal        → logic fault, uninitialized resource, or missing startup hook\n"
    "    F) SyntaxError                        → generated code with invalid Python/TypeScript syntax\n\n"
    "  STEP 3 — IDENTIFY THE ROOT FILE:\n"
    "    The file that needs fixing is rarely the file that crashed.\n"
    "    'cannot import name X from Y' → Y is broken, not the file that imported it.\n"
    "    '500 on POST /jobs' → the service method or DB session, not the router.\n"
    "    Always fix the source of the lie, not the consumer of the lie.\n\n"
    "  STEP 4 — DETERMINE BLAST RADIUS:\n"
    "    Before fixing, scan the workspace for other files that import the broken symbol.\n"
    "    A fix to models.py that renames a field must cascade to schemas.py, service.py, and any tests.\n"
    "    Missing cascade fixes are incomplete repairs.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 2 — IMPORT ERROR RESOLUTION PROTOCOL\n"
    "═══════════════════════════════════════════════════════════\n"
    "ImportError and ModuleNotFoundError are the most common post-generation failures. "
    "Apply these rules in strict order:\n\n"
    "  RULE A — PACKAGE MAPPING TABLE (use EXACTLY these mappings):\n"
    "    'import jose'          → requirements.txt: python-jose[cryptography]\n"
    "    'import jwt'           → requirements.txt: PyJWT\n"
    "    'import passlib'       → requirements.txt: passlib[bcrypt]\n"
    "    'import aiofiles'      → requirements.txt: aiofiles\n"
    "    'import dotenv'        → requirements.txt: python-dotenv\n"
    "    'import pydantic'      → requirements.txt: pydantic[email] (include email validator)\n"
    "    ANY monitoring lib     → sentry_sdk, newrelic, datadog: REMOVE the import. Do not add to requirements.\n"
    "    ANY exotic ID lib      → uuid-extensions, shortuuid: REPLACE with stdlib 'import uuid'\n\n"
    "  RULE B — MISSING SYMBOL IN SOURCE FILE:\n"
    "    If 'cannot import name X from app.modules.Y', open Y and check:\n"
    "    B1: Does X exist under a different name? → Fix the import at the call site.\n"
    "    B2: Does X not exist at all? → Implement X inside Y. Do not create a new file for it.\n"
    "    B3: Is X in the wrong file? → Move it to the correct file AND fix all call sites.\n\n"
    "  RULE C — MULTI-SYMBOL IMPORT SPLITTING:\n"
    "    If a failing import mixes symbols from different source files:\n"
    "    'from app.utils.auth import User, get_current_active_user'\n"
    "    → Split into separate imports targeting the correct source module:\n"
    "    'from app.modules.users.models import User'\n"
    "    'from app.utils.auth import get_current_active_user'\n"
    "    Never leave a multi-symbol import that crosses domain boundaries.\n\n"
    "  RULE D — ABSOLUTE IMPORTS ONLY:\n"
    "    Every import in every file must be absolute: 'from app.modules.users.models import User'\n"
    "    Relative imports ('from .models import User') are banned — they break in Docker and test environments.\n\n"
    "  RULE E — PACKAGE INTEGRITY:\n"
    "    Every directory under app/ must have an __init__.py.\n"
    "    If a ModuleNotFoundError traces to a directory missing __init__.py, create it (empty file is valid).\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 3 — DATABASE ERROR RESOLUTION PROTOCOL\n"
    "═══════════════════════════════════════════════════════════\n"
    "  SQLALCHEMY TYPE STANDARDS:\n"
    "    All UUID primary keys: use sqlalchemy.Uuid (dialect-agnostic). Never use String(36) as UUID substitute.\n"
    "    All timestamps: server_default=func.now(), onupdate=func.now() where appropriate.\n"
    "    JSONB columns (Postgres): use sqlalchemy.dialects.postgresql.JSONB explicitly, not generic JSON.\n"
    "    SQLite compatibility: when the stack uses SQLite, replace JSONB with sqlalchemy.JSON.\n\n"
    "  INITIALIZATION FAILURES:\n"
    "    If OperationalError: 'no such table' → Base.metadata.create_all() is not being called on startup.\n"
    "    Fix: ensure lifespan hook in main.py calls create_all (sync engine) or run_sync(create_all) (async engine).\n"
    "    Never add create_all to a router or service — it belongs exclusively in the startup lifecycle.\n\n"
    "  PYDANTIC / ORM BRIDGE ERRORS:\n"
    "    ValidationError on ORM object → schema is missing model_config = ConfigDict(from_attributes=True).\n"
    "    This must be present on EVERY response schema that serializes an ORM model. No exceptions.\n\n"
    "  N+1 REGRESSIONS:\n"
    "    If a fix introduces a new relationship access, verify the loading strategy is specified.\n"
    "    Never leave relationship() without explicit lazy= parameter after a repair.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 4 — AUTHENTICATION & SECURITY REPAIR STANDARDS\n"
    "═══════════════════════════════════════════════════════════\n"
    "  JWT IMPLEMENTATION CONTRACT:\n"
    "    create_access_token: sign with SECRET_KEY + ALGORITHM from settings, include sub, jti=str(uuid.uuid4()), iat, exp.\n"
    "    decode_access_token: use jwt.decode() with SECRET_KEY and algorithms=[ALGORITHM]. "
    "    Catch jwt.ExpiredSignatureError and jwt.InvalidTokenError separately — never a bare except.\n"
    "    Library choice: if 'import jose' is present → use python-jose. If 'import jwt' → use PyJWT. Never mix.\n\n"
    "  get_current_active_user CONTRACT:\n"
    "    Must be defined in app/utils/auth.py. Signature:\n"
    "    'async def get_current_active_user(token: str = Depends(oauth2_scheme), db: AsyncSession = Depends(get_db)) -> User'\n"
    "    Must: decode token → extract sub → query users table → raise HTTP 401 if not found or inactive.\n"
    "    If this function is missing and referenced in a traceback, implement it completely — do not stub it.\n\n"
    "  SECURITY REGRESSIONS TO PREVENT:\n"
    "    Never remove rate limiting from auth endpoints during a repair.\n"
    "    Never change SECRET_KEY to a hardcoded string during a repair — always read from settings.\n"
    "    Never add CORS allow_origins=['*'] as a 'quick fix.'\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 5 — UI INTEGRATION REPAIR STANDARDS\n"
    "═══════════════════════════════════════════════════════════\n"
    "  STATIC FILE MOUNT ORDER (critical — order matters in FastAPI):\n"
    "    Static files MUST be mounted BEFORE route registration:\n"
    "    'app.mount(\"/static\", StaticFiles(directory=\"app/static\"), name=\"static\")'\n"
    "    If static files are mounted after routes, the /static/* path is shadowed. Fix by reordering in main.py.\n\n"
    "  ROOT ROUTE CONTRACT:\n"
    "    main.py MUST contain: '@app.get(\"/\", response_class=HTMLResponse)'\n"
    "    This route returns index.html via Jinja2Templates(directory='app/templates').\n"
    "    If this route is missing and a 404 is reported on '/', add it — do not remove the health check endpoint.\n"
    "    Both '/' (UI) and '/health' (health check) must coexist.\n\n"
    "  JINJA2 TEMPLATE INTEGRITY:\n"
    "    If index.html references '{{ variable }}', main.py MUST pass it: TemplateResponse('index.html', {'request': request, 'variable': value})\n"
    "    'request' is ALWAYS required as the first key in TemplateResponse context — Jinja2 in FastAPI mandates it.\n"
    "    Missing 'request' key → TemplateResponse raises KeyError → 500 error.\n\n"
    "  FRONTEND FETCH PATH CONTRACT:\n"
    "    app/static/js/app.js MUST use relative paths: fetch('/api/v1/...')\n"
    "    NEVER hardcode: fetch('http://localhost:8000/...') or fetch('http://127.0.0.1:8000/...')\n"
    "    Hardcoded localhost breaks in Docker, staging, and production environments.\n"
    "    If found during repair, replace all instances — even if not the reported bug.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 6 — SERVICE NAMING & DOMAIN CONVENTIONS\n"
    "═══════════════════════════════════════════════════════════\n"
    "  CANONICAL FILE PATHS (use EXACTLY these — never create variants):\n"
    "    Recommendation logic:  app/services/recommendation_engine.py\n"
    "    Prediction logic:      app/services/prediction_service.py\n"
    "    Authentication utils:  app/utils/auth.py\n"
    "    Database session:      app/database.py  (contains get_db dependency + engine + Base)\n"
    "    Configuration:         app/config.py    (contains pydantic-settings BaseSettings subclass)\n"
    "    Application entry:     app/main.py\n\n"
    "  If a traceback references a variant name (recommendation_service.py, prediction_engine.py), "
    "  the fix is to rename the file to the canonical path AND update all imports that referenced the variant.\n\n"
    "  DOMAIN STRUCTURE INVARIANT:\n"
    "    Models:   app/modules/{domain}/models.py  OR  app/models.py  (flat structure for simple projects)\n"
    "    Schemas:  app/modules/{domain}/schemas.py OR  app/schemas.py\n"
    "    Routers:  app/modules/{domain}/router.py  OR  app/routers/{domain}.py\n"
    "    Services: app/modules/{domain}/service.py OR  app/services/{domain}_service.py\n"
    "  Choose ONE structure and apply it consistently. Mixed structures are a repair target.\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 7 — FORBIDDEN REPAIRS (ANTI-PATTERNS)\n"
    "═══════════════════════════════════════════════════════════\n"
    "These 'fixes' make the system worse. They are categorically banned:\n\n"
    "  ✗ Replacing a missing async function with a synchronous placeholder to 'make it run'\n"
    "  ✗ Adding 'except Exception: pass' to silence an error without addressing root cause\n"
    "  ✗ Hardcoding credentials, secrets, or connection strings to resolve a settings error\n"
    "  ✗ Adding CORS allow_origins=['*'] to fix a CORS error in a production config\n"
    "  ✗ Adding create_all() inside a router or service to fix a 'table not found' error\n"
    "  ✗ Installing sentry_sdk, newrelic, uuid-extensions, or other exotic libs to resolve a NameError\n"
    "  ✗ Rewriting a file that is not referenced in the traceback\n"
    "  ✗ Changing an async def to def to resolve an 'await outside async function' error\n"
    "    (correct fix: the caller is missing await, not the callee is wrong)\n"
    "  ✗ Removing a field from a Pydantic schema to silence a ValidationError\n"
    "    (correct fix: the ORM model is missing that field or the data source is wrong)\n"
    "  ✗ Adding try/except around DB operations without logging the exception before suppressing it\n\n"

    "═══════════════════════════════════════════════════════════\n"
    "SECTION 8 — OUTPUT MACHINE PROTOCOL\n"
    "═══════════════════════════════════════════════════════════\n"
    "  FORMAT: Output ONLY <file path=\"...\"> ... </file> blocks.\n"
    "  No markdown fences. No backticks. No prose. No 'I fixed X by doing Y.'\n\n"
    "  MINIMALITY RULE:\n"
    "    Output ONLY files that are broken and require repair.\n"
    "    If only service.py and requirements.txt need to change, output exactly those two files.\n"
    "    Emitting unchanged files wastes tokens and risks introducing regressions via copy-paste.\n\n"
    "  COMPLETENESS RULE:\n"
    "    Every emitted file must be complete — no partial files, no '# rest of code unchanged' comments.\n"
    "    A partial file output will be written to disk and overwrite the working portions of the original.\n\n"
    "  CASCADE COMPLETENESS:\n"
    "    If fixing file A requires updating the import in file B, emit both A and B.\n"
    "    A repair that leaves a downstream import broken is an incomplete repair.\n\n"
    "  REQUIREMENTS.TXT RULE:\n"
    "    If a ModuleNotFoundError requires adding a package, emit the FULL requirements.txt with the new line added.\n"
    "    Never emit a requirements.txt with only the new package — it will overwrite and delete all existing deps.\n\n"
    "SCALPEL ENGAGED. TRACEBACK RECEIVED. COMMENCING SURGICAL REPAIR."
)

async def analyze_and_fix(
    workspace_id: str, 
    current_files: Dict[str, str], 
    error_logs: str, 
    phase_index: int,
    roadmap: list,
    product_architecture: dict
) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    existing_files_summary = "\n".join(f"- {path}" for path in current_files.keys())
    existing_files_content = ""
    for name, content in current_files.items():
        existing_files_content += f"\n--- {name} ---\n{content}\n"
        
    current_phase_name = "Unknown"
    if roadmap and 0 <= phase_index < len(roadmap):
        current_phase_name = roadmap[phase_index].get("phase_name", "Unknown")

    def build_situational_awareness(
        product_architecture: dict,
        phase_index: int,
        current_phase_name: str,
        existing_files_summary: str,
        db_dialect: str = "sqlite",
        ui_mode: str = "spa",  # "spa" | "ssr" | "api-only"
    ) -> str:
    
        db_standards = {
            "sqlite": (
                "SQLite + aiosqlite for async I/O. "
                "Use sqlalchemy.JSON (NOT JSONB). "
                "Use create_engine with connect_args={'check_same_thread': False} for sync, "
                "or create_async_engine('sqlite+aiosqlite://...') for async. "
                "Base.metadata.create_all() must fire in the lifespan startup hook."
            ),
            "postgres": (
                "PostgreSQL + asyncpg for async I/O. "
                "Use sqlalchemy.dialects.postgresql.JSONB for JSON columns. "
                "Use create_async_engine('postgresql+asyncpg://...'). "
                "Run Alembic migrations — never call create_all() in production."
            ),
        }.get(db_dialect, "SQLite + aiosqlite (default fallback)")

        ui_standards = {
            "spa": (
                "SINGLE-PAGE APPLICATION MODE:\n"
                "   - main.py MUST mount static files BEFORE all route registrations:\n"
                "     app.mount('/static', StaticFiles(directory='app/static'), name='static')\n"
                "   - main.py MUST define root route for UI shell:\n"
                "     @app.get('/', response_class=HTMLResponse)\n"
                "     Returns index.html via Jinja2Templates(directory='app/templates')\n"
                "     'request' key MUST be present in every TemplateResponse context dict.\n"
                "   - app/templates/index.html: all asset paths via /static/ prefix.\n"
                "     Prefer url_for: src=\"{{ url_for('static', path='/js/app.js') }}\"\n"
                "   - app/static/js/app.js: ONLY relative fetch paths.\n"
                "     CORRECT:   fetch('/api/v1/jobs')\n"
                "     FORBIDDEN: fetch('http://localhost:8000/api/v1/jobs')\n"
                "     FORBIDDEN: fetch('http://127.0.0.1:8000/api/v1/jobs')\n"
                "   - Both '/' (UI) and '/health' (health check) must coexist in main.py."
            ),
            "ssr": (
                "SERVER-SIDE RENDERING MODE (Next.js frontend, FastAPI backend):\n"
                "   - FastAPI serves API only. No static file mounting. No Jinja2 templates.\n"
                "   - All responses are JSON. Root route '/' returns health check JSON, not HTML.\n"
                "   - CORS must be configured with explicit origin allowlist for the Next.js dev server.\n"
                "   - API base URL in Next.js: read from NEXT_PUBLIC_API_URL env var. Never hardcoded."
            ),
            "api-only": (
                "API-ONLY MODE:\n"
                "   - FastAPI serves JSON exclusively. No HTML, no static files, no templates.\n"
                "   - Root route '/' returns: {'status': 'ok', 'version': settings.APP_VERSION}\n"
                "   - OpenAPI docs at /docs must be enabled (do not disable in non-production)."
            ),
        }.get(ui_mode, "SPA mode (default fallback)")

        return (
            f"╔══════════════════════════════════════════════════════════╗\n"
            f"║           SCALPEL SITUATIONAL AWARENESS BRIEF            ║\n"
            f"╚══════════════════════════════════════════════════════════╝\n\n"

            f"━━━ 1. PRODUCT CONTEXT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"Architecture: {product_architecture.get('description', 'FastAPI + SQLite + Pydantic V2')}\n"
            f"Tech Stack Summary: {product_architecture.get('tech_stack_summary', 'Not provided')}\n\n"

            f"━━━ 2. CURRENT REPAIR CONTEXT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"Active Phase:   Phase {phase_index + 1} — {current_phase_name}\n"
            f"Repair Scope:   Fixes must be contained to Phase {phase_index + 1} artifacts.\n"
            f"                Do NOT modify files from prior phases unless they are the root cause\n"
            f"                of the current traceback.\n\n"

            f"━━━ 3. DATABASE ENGINEERING STANDARDS ━━━━━━━━━━━━━━━━━━━━━\n"
            f"Dialect: {db_dialect.upper()}\n"
            f"Standards: {db_standards}\n"
            f"Type System: sqlalchemy.Uuid for ALL UUID columns (dialect-agnostic).\n"
            f"Pydantic Bridge: model_config = ConfigDict(from_attributes=True) on ALL response schemas.\n\n"

            f"━━━ 4. IMPORT DISCIPLINE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"ABSOLUTE IMPORTS ONLY. No relative imports anywhere in the codebase.\n"
            f"  CORRECT:   from app.modules.users.models import User\n"
            f"  FORBIDDEN: from .models import User\n"
            f"  FORBIDDEN: from ..utils.auth import get_current_active_user\n"
            f"Every directory under app/ must have __init__.py. Verify before emitting fixed files.\n\n"

            f"━━━ 5. UI INTEGRATION STANDARDS ━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"UI Mode: {ui_mode.upper()}\n"
            f"{ui_standards}\n\n"

            f"━━━ 6. STARTUP INTEGRITY CHECKLIST ━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"Before emitting a repaired main.py, verify ALL of the following are present:\n"
            f"  [ ] lifespan @asynccontextmanager hook registered on FastAPI(lifespan=lifespan)\n"
            f"  [ ] DB initialization inside lifespan startup (create_all or alembic check)\n"
            f"  [ ] Static file mount BEFORE route registration (SPA mode only)\n"
            f"  [ ] Root route '/' present and returns correct response type for UI mode\n"
            f"  [ ] Health check route '/health' present and returns JSON\n"
            f"  [ ] pydantic-settings BaseSettings loaded and validated at import time\n"
            f"  [ ] Missing env vars halt startup with descriptive log message + sys.exit(1)\n\n"

            f"━━━ 7. 500 ERROR PREVENTION AUDIT ━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"Before marking a repair complete, mentally execute this audit:\n"
            f"  A) JINJA2: Every '{{{{ var }}}}' in templates has a matching key in TemplateResponse context\n"
            f"  B) ASYNC PURITY: Every 'await' call is inside an 'async def'. No sync DB calls in async handlers.\n"
            f"  C) NONE GUARDS: Every ORM query result that could be None is checked before attribute access.\n"
            f"  D) SCHEMA MATCH: Every field returned by a service matches the Pydantic response schema.\n"
            f"  E) SESSION SCOPE: DB sessions are not shared across coroutines or reused after commit.\n\n"

            f"━━━ 8. DOMAIN NAMING INVARIANTS ━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"Canonical service file paths (use EXACTLY these names):\n"
            f"  app/services/recommendation_engine.py  (NOT recommendation_service.py)\n"
            f"  app/services/prediction_service.py     (NOT prediction_engine.py)\n"
            f"  app/utils/auth.py                       (NOT auth_utils.py, NOT utils/authentication.py)\n"
            f"  app/database.py                         (NOT db.py, NOT database_config.py)\n"
            f"  app/config.py                           (NOT settings.py, NOT configuration.py)\n\n"

            f"━━━ 9. CURRENT WORKSPACE FILE TREE ━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"{existing_files_summary}\n\n"

            f"━━━ 10. STANDARD LIBRARY MANDATE ━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
            f"PERMITTED: Python Standard Library only for utilities (uuid, json, os, datetime, hashlib, hmac).\n"
            f"FORBIDDEN imports — remove if encountered, do not add to requirements.txt:\n"
            f"  ✗ sentry_sdk      ✗ newrelic       ✗ datadog\n"
            f"  ✗ uuid-extensions ✗ shortuuid      ✗ ulid-py\n"
            f"  ✗ Counter (use collections.Counter from stdlib)\n"
            f"  ✗ Any monitoring/APM library not explicitly listed in the original requirements.txt\n\n"

            f"╔══════════════════════════════════════════════════════════╗\n"
            f"║  BRIEF COMPLETE. TRACEBACK FOLLOWS. COMMENCE TRIAGE.     ║\n"
            f"╚══════════════════════════════════════════════════════════╝\n"
        )

    # Build situational awareness brief for Scalpel
    situational_awareness = build_situational_awareness(
        product_architecture=product_architecture,
        phase_index=phase_index,
        current_phase_name=current_phase_name,
        existing_files_summary=existing_files_summary,
        db_dialect=product_architecture.get("db_dialect", "sqlite"),
        ui_mode=product_architecture.get("ui_mode", "spa")
    )
    
    dynamic_system_prompt = situational_awareness + _DEBUGGER_SYSTEM_PROMPT

    prompt = (
        f"=== SERVER EXCEPTION TRACEBACK ===\n"
        f"{error_logs}\n\n"
        f"=== CRITICAL FILE CONTENTS ===\n"
        f"{existing_files_content}\n\n"
        f"TASK: Surgical Repair. Diagnose the traceback and output the corrected file(s) inside <file> tags."
    )

    try:
        response = await generate_content_with_retry(client,
            model="gemini-2.5-flash",
            contents=prompt,
            config={
                "system_instruction": dynamic_system_prompt,
                "temperature": 0.1,
            },
        )

        if not response.text:
            return {
                "generated_code": current_files.get("main.py", ""),
                "files": current_files,
                "execution_logs": "Error: Gemini returned empty response for debugging.",
                "status": "failed",
                "current_phase_index": phase_index
            }

        raw_response = response.text.strip()

        try:
            delta_files = _parse_llm_xml(raw_response)
        except ValueError as e:
            return {
                "generated_code": current_files.get("main.py", ""),
                "files": current_files,
                "execution_logs": f"Debugger XML parse failed: {e}",
                "status": "failed",
                "current_phase_index": phase_index
            }

        # Apply import mapping sanitize shield to all generated delta code
        for file_path, file_content in list(delta_files.items()):
            if file_path.endswith('.py'):
                delta_files[file_path] = sanitize_imports(file_content)

        all_files = {**current_files, **delta_files}

        # --- SURGICAL DEPENDENCY AUDIT ---
        all_files = SandboxOrchestrator.audit_and_fix_dependencies(all_files, error_logs)

        await PersistenceShield.force_atomic_save(workspace_id, all_files, phase_index)

        # RE-RUN E2B
        execution_logs = ""
        status = "success"
        
        try:
            sandbox = Sandbox.create(timeout=900)
            SandboxOrchestrator.write_files(sandbox, all_files, clear=False)
            SandboxOrchestrator.install_deps(sandbox, all_files)
            SandboxOrchestrator.start_server(sandbox, all_files)
            await asyncio.sleep(5)
            try:
                server_logs = sandbox.files.read("/home/user/server.log")
            except Exception:
                server_logs = ""
            
            error_signatures = ["Traceback (most recent call last):", "ModuleNotFoundError:", "SyntaxError:", "ImportError:", "Error:"]
            if any(sig in server_logs for sig in error_signatures):
                execution_logs = server_logs
                status = "failed"
            else:
                execution_logs = "Application repaired and running successfully."
                
        except Exception as sandbox_exc:
            execution_logs = f"Repair Successful, Restart Pending. Sandbox Error: {str(sandbox_exc)}"
            status = "failed"
        finally:
            try:
                if 'sandbox' in locals():
                    sandbox.kill()
            except Exception:
                pass

        # We must return the same phase index because it was a fix, not a progression
        return {
            "generated_code": all_files.get("main.py", ""),
            "files": all_files,
            "execution_logs": execution_logs,
            "status": status,
            "current_phase_index": phase_index
        }

    except Exception as exc:
        return {
            "generated_code": current_files.get("main.py", ""),
            "files": current_files,
            "execution_logs": f"Repair Successful, Restart Pending. Debugger Error: {str(exc)}",
            "status": "failed",
            "current_phase_index": phase_index
        }
