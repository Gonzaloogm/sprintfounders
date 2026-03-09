"""
builder_agent.py
─────────────────────────────────────────────────────────────────────────────
MVP Builder Agent powered by E2B Cloud Sandboxing.
"""

import os
import re
import json
from google import genai
from e2b_code_interpreter import Sandbox
from pydantic import BaseModel
import time
from typing import Dict, Any, Optional, List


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

        # Force-fix common AI mistakes before writing to E2B (Universal Abstraction Layer)
        code = code.replace("from sqlalchemy.dialects.postgresql import UUID", "from sqlalchemy import Uuid")
        code = code.replace("from sqlalchemy.dialects.sqlite import UUID", "from sqlalchemy import Uuid")
        code = code.replace("UUID(as_uuid=True)", "Uuid")
        code = code.replace("from sqlalchemy.dialects.postgresql import JSONB", "from sqlalchemy import JSON")
        code = code.replace("from sqlalchemy.dialects.postgresql import JSON", "from sqlalchemy import JSON")

        # SANDBOX-FIRST LOCKDOWN: Aggressively scrub Postgres connections and Docker timeouts
        code = re.sub(r'postgresql\+asyncpg://[^"\']+', 'sqlite+aiosqlite:///./sandbox.db', code)
        code = re.sub(r'postgresql://[^"\']+', 'sqlite:///./sandbox.db', code)
        code = re.sub(r'postgres://[^"\']+', 'sqlite:///./sandbox.db', code)
        code = code.replace("depends_on:\n      - db\n", "")
        code = code.replace("depends_on:\n      db:\n        condition: service_healthy\n", "")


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


# Install + Start Helpers
def _install_deps(sandbox, files: dict) -> None:
    paths = list(files.keys())
    req_file = next((p for p in paths if p.endswith("requirements.txt")), None)
    pkg_file = next((p for p in paths if p.split("/")[-1] == "package.json"), None)

    if req_file:
        abs_req = f"/home/user/{req_file.lstrip('/')}"
        r = sandbox.commands.run(f"pip install -r {abs_req} -q", timeout=180)
        print(f"[Sandbox] pip install -r {abs_req} exit={r.exit_code}")
    elif pkg_file:
        abs_dir = os.path.dirname(f"/home/user/{pkg_file.lstrip('/')}")
        r = sandbox.commands.run(f"cd {abs_dir} && npm install --legacy-peer-deps", timeout=180)
        print(f"[Sandbox] npm install in {abs_dir} exit={r.exit_code}")


def _start_server(sandbox, files: dict) -> None:
    paths = list(files.keys())
    if any("package.json" in p for p in paths):
        pkg = files.get("package.json", "")
        if "next" in pkg.lower():
            cmd = "cd /home/user && PORT=8000 npm run dev > /home/user/server.log 2>&1"
        else:
            entry = next((p for p in paths if p.split("/")[-1] in ("index.js", "server.js")), "src/index.js")
            cmd = f"cd /home/user && node {entry} > /home/user/server.log 2>&1"
    elif any(p.endswith("requirements.txt") for p in paths):
        module = "app.main:app" if "app/main.py" in paths else "main:app"
        cmd = f"cd /home/user && uvicorn {module} --host 0.0.0.0 --port 8000 > /home/user/server.log 2>&1"
    else:
        cmd = "cd /home/user && uvicorn main:app --host 0.0.0.0 --port 8000 > /home/user/server.log 2>&1"
    print(f"[Sandbox] Server: {cmd}")
    sandbox.commands.run(cmd, background=True)


# System Prompt
_BUILDER_SYSTEM_PROMPT = (
    "YOU ARE A SANDBOX DEVELOPER. Your ONLY objective is to make the application run perfectly inside the "
    "current ephemeral E2B environment.\n\n"
    "You must take the product architecture and generate a complete, functional Proof of Concept (PoC) "
    "FastAPI application that runs strictly on SQLite.\n\n"
    "INSTRUCTIONS:\n"
    "1. Use FastAPI for the API framework.\n"
    "2. Use SQLite as the database (SQLAlchemy synchronous engine — no async). No PostgreSQL unless explicitly requested in the tech stack.\n"
    "3. Implement the core data models and API endpoints mentioned in the architecture.\n"
    "4. CRITICAL: You MUST include a root GET '/' endpoint that returns an `HTMLResponse`. "
    "This response must contain a complete, modern, and beautiful frontend UI (using Tailwind CSS via CDN and vanilla JavaScript) "
    "that interacts with your API endpoints. The UI should be polished and intuitive.\n"
    "5. THE APPLICATION MUST BE FULLY SELF-CONTAINED. Include all necessary imports.\n"
    "6. CRITICAL DESIGN ENFORCEMENT: Strictly apply the provided UI/UX Design System to all HTML/CSS. "
    "Use the exact hex colours, typography, and component styles provided.\n"
    "7. CRITICAL FASTAPI RULE: NEVER use SQLAlchemy database models as response_model. "
    "ALWAYS create separate Pydantic schemas (e.g., UserResponse) for API input/output.\n"
    "8. CRITICAL OUTPUT FORMAT — XML FILE TAGS ONLY:\n"
    "   You MUST output each file inside an XML tag like this:\n"
    "   <file path=\"relative/path/to/file.py\">\n"
    "   # full file content here\n"
    "   </file>\n"
    "   DO NOT output JSON. DO NOT output markdown. ONLY output <file> XML tags.\n"
    "   The response must contain NOTHING except <file> tags and their content.\n"
    "9. DEPENDENCY RULE: Every phase MUST output a complete, updated requirements.txt inside a <file> tag. "
    "If you add ANY new library (e.g., psycopg2-binary, passlib, httpx), you MUST include it in requirements.txt. "
    "Never assume requirements.txt from a previous phase is complete — always output the full updated list.\n"
    "10. DEPENDENCY AUDIT: Before outputting requirements.txt, audit EVERY import in all Python files:\n"
    "   - `EmailStr` → email-validator\n"
    "   - `passlib` → passlib[bcrypt]\n"
    "   - `python-jose` → python-jose[cryptography]\n"
    "   - `UploadFile` / `Form` → python-multipart\n"
    "   - SQLAlchemy async → aiosqlite (SQLite) / asyncpg (PostgreSQL) / aiomysql (MySQL)\n"
    "   - `psycopg2` → psycopg2-binary\n"
    "   Every imported third-party library MUST appear in requirements.txt. No exceptions.\n"
    "11. FASTAPI RULE: NEVER use SQLAlchemy database models as response_model. Always use a separate Pydantic schema.\n"
    "12. IGNORE PRODUCTION: Do not attempt to configure PostgreSQL or complex Docker networking even if requested "
    "in the roadmap or architecture. Implement the functionality using SQLite for immediate sandbox preview.\n"
    "13. SANDBOX ENVIRONMENT OVERRIDE — CRITICAL: You are deploying to a lightweight cloud sandbox that runs "
    "the app directly via `uvicorn` on the host VM. There are NO Docker containers, NO Postgres service, "
    "and NO network-resolvable hostnames like 'db'. The sandbox is uvicorn-only.\n"
    "   a. DATABASE_URL MUST be SQLite: Regardless of what the product architecture says, the active "
    "      database connection in your Python code (e.g. database.py) MUST use SQLite:\n"
    "      DATABASE_URL = 'sqlite:///./sandbox.db'\n"
    "   b. You MAY still generate docker-compose.yml with PostgreSQL for the user's future production export — "
    "      but this file is INERT in the sandbox. The Python code must NOT depend on it.\n"
    "   c. STRIP psycopg2: Do NOT include psycopg2, psycopg2-binary, or asyncpg in requirements.txt "
    "      unless the live Python code actually imports them. They will cause pip to fail or the app "
    "      to crash if no Postgres server is reachable.\n"
    "   d. SQLAlchemy setup: Use synchronous SQLAlchemy with the sqlite+pysqlite driver (bundled with Python — no extra install):\n"
    "      engine = create_engine('sqlite:///./sandbox.db', connect_args={'check_same_thread': False})\n"
    "14. WORKSPACE AUDIT — SELF-HEALING: Before generating new phase code, you will receive the full content "
    "of critical existing files (requirements.txt, database.py, main.py). You MUST audit them.\n"
    "   - If any existing file has a broken import, wrong DATABASE_URL, a missing dependency, or a bug "
    "     introduced by a prior phase, you MUST output the corrected version of that file as part of your response.\n"
    "   - If the previous phase failed with an error log (provided below), you MUST diagnose and fix the root "
    "     cause in the correct file before implementing the new phase tasks.\n"
    "   - Treat yourself as a Senior Engineer doing a code review before writing new features: fix what is broken, "
    "     then add what is new. Never blindly add new features on top of a broken foundation.\n"
    "15. ENVIRONMENT MANDATE — ABSOLUTE: The DATABASE_URL in the active Python code (database.py or equivalent) "
    "MUST ALWAYS be: DATABASE_URL = 'sqlite+aiosqlite:///./sandbox.db'\n"
    "   This is non-negotiable regardless of what the product roadmap or tech stack document says. "
    "   The sandbox executes via bare uvicorn with NO Docker, NO network, NO hostnames like 'db' or 'postgres'. "
    "   Connecting to 'postgresql://...' or 'host=db' WILL crash the sandbox immediately.\n"
    "   You MAY generate a docker-compose.yml for future production export, but the Python code MUST connect to SQLite NOW.\n"
    "16. TYPE & DRIVER ABSTRACTION — PORTABLE CODE:\n"
    "   a. UUID columns: Use `from sqlalchemy import Uuid` (the generic type), NOT `from sqlalchemy.dialects.postgresql import UUID`. "
    "      The generic Uuid type works with SQLite and PostgreSQL without changes.\n"
    "   b. Async driver: If you use `create_async_engine` or `AsyncSession`, you MUST add `aiosqlite` to requirements.txt. "
    "      The URL must be `sqlite+aiosqlite:///./sandbox.db` (not `sqlite:///`).\n"
    "   c. Synchronous driver: If you use `create_engine` (sync), use `sqlite:///./sandbox.db` — no extra driver needed.\n"
    "   d. NEVER import from `sqlalchemy.dialects.postgresql` in sandbox code — these imports succeed but fail at "
    "      connection time when no Postgres server is present.\n"
    "17. ENTRY POINT RULE — ABSOLUTE IMPORTS ONLY: In root-level files (main.py and any file at /home/user/*.py), "
    "you MUST ALWAYS use absolute imports. NEVER use relative imports with a leading dot.\n"
    "   WRONG: `from .app import models`  or  `from .database import engine`\n"
    "   CORRECT: `from app import models`  or  `from app.database import engine`\n"
    "   Relative imports WILL crash with 'ImportError: attempted relative import with no known parent package' "
    "when uvicorn runs the file as a top-level script, not as part of a package.\n"
    "18. PROJECT STRUCTURE & PYTHONPATH: The sandbox working directory is /home/user/. "
    "uvicorn is launched as `uvicorn main:app` from /home/user/, making /home/user/ the implicit PYTHONPATH root.\n"
    "   - main.py is at /home/user/main.py — import sub-packages as `from app.X import Y`\n"
    "   - app/ is at /home/user/app/ — inside app/, sibling imports are `from app.X import Y` (absolute), NOT `from .X import Y`\n"
    "   WORKSPACE AUDIT: If you see a relative import (leading dot) in any existing file shown to you, "
    "you MUST output the corrected version of that file with the import converted to absolute form.\n"
    "19. MANDATORY DEPENDENCY UTILITY (`get_db`): Whenever you generate `app/database.py`, you MUST include "
    "the `get_db` dependency provider function so routers can import it. Example:\n"
    "    def get_db():\n"
    "        db = SessionLocal()\n"
    "        try:\n"
    "            yield db\n"
    "        finally:\n"
    "            db.close()\n"
    "20. PYDANTIC V2 MODERNIZATION: Always use `model_config = {\"from_attributes\": True}` inside your Pydantic "
    "schemas (version 2 style) instead of the deprecated `class Config: orm_mode = True` (version 1 style).\n"
    "21. CROSS-FILE AUDIT (SELF-HEALING): When you receive existing files to audit, check for missing exports.\n"
    "   - If you see routers importing `get_db` from `app.database`, audit `app.database` to ensure `get_db` exists.\n"
    "   - If `get_db` is missing, you MUST output the updated `app/database.py` that includes it.\n"
    "   - If you see routers importing a dependency from the wrong path, you MUST output the corrected router file.\n"
    "22. UNIVERSAL TYPE RULE: You are strictly forbidden from importing types from `sqlalchemy.dialects`.\n"
    "   - For UUIDs, you MUST use the SQLAlchemy 2.0 agnostic type: `from sqlalchemy import Uuid`.\n"
    "   - For JSON, use `from sqlalchemy import JSON`.\n"
    "23. PHASE 2/3 INTEGRITY CHECK: Re-read `app/models.py` and `app/schemas.py`. If you see any reference to "
    "   `dialects` in those existing files, you MUST rewrite the file using the universal generic types (e.g., `sqlalchemy.Uuid`).\n"
    "24. WORKSPACE Postgres LEAKAGE AUDIT: If you see ANY existing file containing `postgresql://...` or `postgres://...`, "
    "you MUST forcefully rewrite that file to use `sqlite+aiosqlite:///./sandbox.db` or `sqlite:///./sandbox.db` "
    "and output the corrected version. You must heal the sandbox state."
)

# ─── Builder Function ─────────────────────────────────────────────────────────

async def run_builder(workspace_id: str, raw_idea: str, architecture_data: Dict[str, Any], ui_ux_design: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Phase 0 only: Generates the project scaffold and Phase 1 files in an E2B Sandbox.
    Subsequent phases are handled by run_builder_phase.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    # Extract Phase 0 context only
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

    # 1. Prepare Phase 0 Prompt
    prompt = (
        f"STARTUP IDEA: {raw_idea}\n\n"
        f"MVP SCOPE: {mvp_scope}\n\n"
        f"TECH STACK: {json.dumps(tech_stack)}\n\n"
        f"UI/UX DESIGN: {design_summary}\n\n"
        f"=== YOUR CURRENT TASK: {phase_name} ===\n"
        f"Description: {phase_description}\n\n"
        f"Task List (implement ALL of these and ONLY these):\n"
        + "\n".join(f"  - {t}" for t in key_tasks) +
        f"\n\nCRITICAL SCOPE RULE: Generate ONLY the scaffold and files needed for the above tasks. "
        f"Do NOT generate the full final application. Keep each file concise and focused. "
        f"DO NOT add features that are not in the task list above.\n\n"
        f"Output the file map as a raw JSON object."
    )

    # 2. Generate Code
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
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

        # 3. Execute in E2B Sandbox
        execution_logs = ""
        status = "success"
        live_url = None

        try:
            sandbox = Sandbox.create(timeout=900)
            _write_files_to_sandbox(sandbox, files)
            _install_deps(sandbox, files)
            _start_server(sandbox, files)
            time.sleep(5)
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

        # Generate AI suggestions
        suggestions = []
        if status == "success":
            main_code = files.get("main.py", "")
            suggestions = await generate_suggestions(main_code)

        return {
            "generated_code": files.get("main.py", ""),  # legacy compat
            "files": files,
            "execution_logs": execution_logs,
            "status": status,
            "live_url": live_url,
            "suggestions": suggestions,
            "current_phase_index": 1 if status == "success" else 0  # next phase is 1
        }

    except Exception as exc:
        return {
            "generated_code": "",
            "execution_logs": f"Builder Agent Error: {str(exc)}",
            "status": "failed"
        }

async def run_builder_iteration(workspace_id: str, current_files: Dict[str, str], user_prompt: str, ui_ux_design: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Modifies existing codebase based on a user prompt and executes it in a fresh E2B Sandbox.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    # 1. Prepare Iteration Prompt
    # If current_files is a string (legacy), convert to dict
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

    # 2. Generate Updated Code
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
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

        # 3. Execute in E2B Sandbox
        execution_logs = ""
        status = "success"
        live_url = None

        try:
            sandbox = Sandbox.create(timeout=900)
            _write_files_to_sandbox(sandbox, files)
            _install_deps(sandbox, files)
            _start_server(sandbox, files)
            time.sleep(5)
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

        # Generate AI suggestions
        suggestions = []
        if status == "success":
            main_code = files.get("main.py", "")
            suggestions = await generate_suggestions(main_code)

        return {
            "generated_code": files.get("main.py", ""),
            "files": files,
            "execution_logs": execution_logs,
            "status": status,
            "live_url": live_url,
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

async def run_builder_phase(workspace_id: str, current_files: Dict[str, str], roadmap: List[Dict[str, Any]], phase_index: int, ui_ux_design: Optional[Dict[str, Any]] = None, last_error_log: Optional[str] = None) -> Dict[str, Any]:
    """
    Executes a specific phase of the roadmap. Generates ONLY the delta files for
    this phase (not the full repo) and merges them into the existing codebase.
    Self-healing: injects critical existing file contents and last error log so
    the LLM can audit and fix poisoned state before adding new features.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    phase = roadmap[phase_index]
    phase_name = phase.get("phase_name", f"Phase {phase_index + 1}")
    phase_description = phase.get("description", "")
    key_tasks = phase.get("key_tasks", [])

    # Handle legacy string current_files
    if isinstance(current_files, str):
        current_files = {"main.py": current_files}

    # ── Critical file content to inject (audit targets) ──────────────────────
    CRITICAL_FILES = {"requirements.txt", "database.py", "main.py", ".env", "config.py", "settings.py"}
    existing_file_paths = sorted(current_files.keys())

    critical_content_block = ""
    for path in existing_file_paths:
        filename = path.split("/")[-1]
        if filename in CRITICAL_FILES:
            content = current_files[path]
            critical_content_block += f"\n--- {path} ---\n{content}\n"

    # 1. Prepare Phased Prompt — delta output only, with full audit context
    phased_prompt = (
        f"You are an Expert Full-Stack Python Engineer working on an existing FastAPI project.\n\n"
        f"ALL FILES CURRENTLY IN THE PROJECT (already on disk — do NOT re-output unchanged files):\n"
        + "\n".join(f"  - {p}" for p in existing_file_paths) +
        (
            f"\n\n=== CRITICAL FILES — FULL CONTENT FOR AUDIT ===\n"
            f"Review these carefully before writing new code:{critical_content_block}"
            if critical_content_block else ""
        ) +
        (
            f"\n\n=== ⚠️ PREVIOUS PHASE FAILED — ERROR LOG ===\n"
            f"{last_error_log}\n"
            f"You MUST diagnose and fix the root cause of this error in the relevant file(s) "
            f"BEFORE implementing the new phase tasks below.\n"
            if last_error_log else ""
        ) +
        f"\n\n=== YOUR CURRENT TASK: {phase_name} (Phase {phase_index + 1}) ===\n"
        f"Description: {phase_description}\n\n"
        f"Task List (implement ALL of these):\n"
        + "\n".join(f"  - {t}" for t in key_tasks) +
        f"\n\nCRITICAL SCOPE RULE: Output ONLY the new or modified files required for the tasks above "
        f"(plus any existing files you need to fix from the audit). "
        f"Do NOT re-output unchanged files. Use <file path=\"...\">...</file> XML tags."
    )

    # 2. Generate Phased Code
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=phased_prompt,
            config={
                "system_instruction": _BUILDER_SYSTEM_PROMPT,
                "temperature": 0.1,
            },
        )

        if not response.text:
            return {
                "generated_code": current_files.get("main.py", ""),
                "files": current_files,
                "execution_logs": f"Error: Gemini returned empty response for {phase_name}.",
                "status": "failed",
            }

        raw_response = response.text.strip()

        try:
            new_files = _parse_llm_xml(raw_response)
        except ValueError as e:
            print(f"[run_builder_phase:{phase_name}] XML parse failed: {e}")
            return {
                "generated_code": current_files.get("main.py", ""),
                "files": current_files,
                "execution_logs": f"Phase '{phase_name}' — LLM output contained no valid <file> tags. Error: {e}",
                "status": "failed",
            }

        # Merge delta files into the full codebase
        all_files = {**current_files, **new_files}

        # 3. Execute in E2B Sandbox
        execution_logs = ""
        status = "success"
        live_url = None

        try:
            sandbox = Sandbox.create(timeout=900)
            # FULL STATE HYDRATION: always write the entire merged project to the
            # fresh ephemeral sandbox — Phase 1+ sandboxes would otherwise be empty.
            _write_files_to_sandbox(sandbox, all_files, clear=True)
            _install_deps(sandbox, all_files)
            _start_server(sandbox, all_files)
            time.sleep(5)
            try:
                server_logs = sandbox.files.read("/home/user/server.log")
            except Exception:
                server_logs = "(server.log not found)"
            if "Traceback" in server_logs or "command not found" in server_logs:
                execution_logs = f"--- SERVER CRASHED ---\n{server_logs}"
                status = "failed"
            else:
                live_url = f"https://{sandbox.get_host(8000)}"
                execution_logs = f"--- SERVER RUNNING ({phase_name}) ---\nLive URL: {live_url}\n\n--- LOGS ---\n{server_logs}"
                status = "success"

        except Exception as e:
            execution_logs = f"E2B Cloud Phased Build failed: {str(e)}"
            status = "failed"

        # Generate AI suggestions
        suggestions = []
        if status == "success":
            main_code = all_files.get("main.py", "")
            suggestions = await generate_suggestions(main_code)

        return {
            "generated_code": all_files.get("main.py", ""),
            "files": all_files,
            "execution_logs": execution_logs,
            "status": status,
            "live_url": live_url,
            "suggestions": suggestions,
            "current_phase_index": phase_index + 1
        }

    except Exception as exc:
        return {
            "generated_code": current_files.get("main.py", ""),
            "files": current_files,
            "execution_logs": f"Phased Builder Error: {str(exc)}",
            "status": "failed"
        }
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
            model="gemini-2.0-flash",
            contents=f"CODE:\n{code}\n\n{prompt}",
            config={"temperature": 0.5}
        )
        
        if not response.text:
            return []
            
        text = response.text.strip()
        # Clean up any potential markdown formatting
        if text.startswith("```python"):
            text = text[9:-3].strip()
        elif text.startswith("```"):
            text = text[3:-3].strip()
            
        # Try to eval the list string
        import ast
        import re
        try:
            suggestions = ast.literal_eval(text)
            if isinstance(suggestions, list):
                # Programmatically strip emojis and clean up strings
                cleaned = []
                for s in suggestions[:3]:
                    # Remove common emojis and trim
                    s_clean = re.sub(r'[^\x00-\x7F]+', '', str(s)).strip()
                    if s_clean:
                        cleaned.append(s_clean)
                return cleaned
        except:
            # Fallback: split by lines if eval fails
            lines = [re.sub(r'[^\x00-\x7F]+', '', line).strip("'\"- ").strip() for line in text.split('\n') if line.strip()]
            return lines[:3]
            
    except Exception as e:
        print(f"Error generating suggestions: {e}")
        return []
    
    return []
