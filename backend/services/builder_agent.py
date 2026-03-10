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
from core.database import supabase, db_execute


IMPORT_MAP = {
    "PyJWT": "jwt",
    "Pillow": "PIL",
    "python-jose": "jose",
    "scikit-learn": "sklearn",
    "psycopg2-binary": "psycopg2",
    "python-multipart": "multipart",
    "passlib": "passlib"
}

DEPENDENCY_MAP = {
    "jose": "python-jose[cryptography]",
    "jwt": "PyJWT",
    "passlib": "passlib[bcrypt]"
}

FORBIDDEN_LIBS = ["sentry_sdk", "newrelic", "datadog", "prometheus_client", "Counter"]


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
        
        # FORBIDDEN LIBRARY PURGE: Remove lines importing unvetted monitoring tools
        for lib in FORBIDDEN_LIBS:
            # Kill-switch: Remove any line containing the forbidden library name or 'Counter'
            code = re.sub(rf'^.*{lib}.*$', '', code, flags=re.MULTILINE)
        
        # Aggressive 'Counter' purge (common hallucination from prometheus_client)
        code = re.sub(rf'^.*Counter\(.*$', '', code, flags=re.MULTILINE)

        # Task 2: No-Exotic-Libs Rule (Standard Library Mandate)
        code = code.replace("import uuid_extensions", "import uuid")
        code = code.replace("from uuid_extensions import", "from uuid import")
        code = code.replace("uuid_extensions.", "uuid.")

        # SANDBOX-FIRST LOCKDOWN: Aggressively scrub Postgres connections and Docker timeouts
        code = re.sub(r'postgresql\+asyncpg://[^"\']+', 'sqlite+aiosqlite:///./sandbox.db', code)
        code = re.sub(r'postgresql://[^"\']+', 'sqlite:///./sandbox.db', code)
        code = re.sub(r'postgres://[^"\']+', 'sqlite:///./sandbox.db', code)
        code = code.replace("depends_on:\n      - db\n", "")
        code = code.replace("depends_on:\n      db:\n        condition: service_healthy\n", "")

        # INDENTATION GUARD: Fix Pydantic V2 model_config indentation if corrupted or at wrong level
        if "model_config = ConfigDict(" in code:
            # Multi-line match for common pydantic indentation error
            code = re.sub(r'([ \t]*)model_config = ConfigDict\(', r'    model_config = ConfigDict(', code)

        # Enforce IMPORT_MAP module names in code
        for pkg, mod in IMPORT_MAP.items():
            code = code.replace(f"import {pkg}", f"import {mod}")
            code = code.replace(f"from {pkg}", f"from {mod}")

        # Fix common AI 'Depends' type hint mistake
        code = code.replace(": Depends =", " =")
        code = code.replace(":Depends=", " =")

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
        for path, content in files.items():
            if not path.endswith(".py"):
                continue
            for module_name, pypi_package in DEPENDENCY_MAP.items():
                if f"import {module_name}" in content or f"from {module_name}" in content:
                    if pypi_package not in reqs:
                        reqs += f"\n{pypi_package}"
        
        # 2. Analyze error logs for ModuleNotFoundError
        if error_logs:
            # Match ModuleNotFoundError: No module named 'jose'
            match = re.search(r"ModuleNotFoundError: No module named ['\"]([^'\"]+)['\"]", error_logs)
            if match:
                missing_module = match.group(1)
                pypi_package = DEPENDENCY_MAP.get(missing_module)
                if pypi_package and pypi_package not in reqs:
                    print(f"[Orchestrator] Fixing missing dependency: {missing_module} -> {pypi_package}")
                    reqs += f"\n{pypi_package}"

        # 3. Purge forbidden libs from requirements.txt
        lines = reqs.split('\n')
        cleaned_lines = [line for line in lines if not any(fl in line for fl in FORBIDDEN_LIBS)]
        reqs = '\n'.join(cleaned_lines)
        
        files[req_file] = reqs.strip()
        return files

    @staticmethod
    def install_deps(sandbox, files: dict) -> None:
        """Audits and installs dependencies with a strict whitelist firewall."""
        paths = list(files.keys())
        req_file = next((p for p in paths if p.endswith("requirements.txt")), None)
        
        if req_file:
            abs_req = f"/home/user/{req_file.lstrip('/')}"
            req_content = sandbox.files.read(abs_req)
            
            # NOTE: We NO LONGER replace pkg with mod in requirements.txt 
            # as it was causing mapping package names to module names incorrectly.
                
            # 2. Infrastructure Firewall: Stripping non-whitelisted or exotic packages
            whitelist = [
                "fastapi", "uvicorn", "sqlalchemy", "aiosqlite", "pydantic", 
                "jinja2", "python-multipart", "PyJWT", "python-dotenv", "passlib", "bcrypt", "python-jose"
            ]
            lines = req_content.split("\n")
            cleaned_lines = []
            for line in lines:
                line = line.strip()
                if not line or line.startswith("#"):
                    cleaned_lines.append(line)
                    continue
                # Basic check: is any whitelisted word in the line?
                if any(w in line.lower() for w in whitelist):
                    cleaned_lines.append(line)
                else:
                    print(f"[Sandbox Firewall] Rejecting non-whitelisted dependency: {line}")
                    
            req_content = "\n".join(cleaned_lines)
            sandbox.files.write(abs_req, req_content)
            sandbox.commands.run(f"pip install -r {abs_req} -q", timeout=180)

    @staticmethod
    def start_server(sandbox, files: dict) -> None:
        """Orchestrates the server launch for FastAPI/Next.js applications."""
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
    "   - UI INTEGRATION MANDATE: `main.py` MUST mount static files: `app.mount('/static', StaticFiles(directory='app/static'), name='static')`.\n"
    "   - `main.py` MUST use `Jinja2Templates(directory='app/templates')` to render `index.html` on the root route.\n"
    "   - Javascript/CSS MUST be routed natively via the mount (e.g. `<script src=\"/static/js/app.js\"></script>`).\n"
    "   - FETCH PATH RESILIENCE: Frontend Javascript (app.js) MUST use relative URLs (e.g., `fetch('/api/v1/...')`). NEVER hardcode `localhost` or `127.0.0.1`.\n"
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
    "10. IMPORT MAPPING RULE & DEPENDENCY AUDIT: Before outputting requirements.txt, audit EVERY import in all Python files. You must remember that some Python libraries have different package names:\n"
    "   - `import jwt` → PyJWT\n"
    "   - `import PIL` → Pillow\n"
    "   - `import sklearn` → scikit-learn\n"
    "   - `EmailStr` → email-validator\n"
    "   - `passlib` → passlib[bcrypt]\n"
    "   - `python-jose` or `jose` → python-jose[cryptography]\n"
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
    "19. STANDARD LIBRARY MANDATE — NO EXOTIC LIBS: You are FORBIDDEN from using non-standard libraries for basic tasks. "
    "Use ONLY the Python Standard Library (e.g., `import uuid`, `import json`, `import os`). NEVER use extensions like `uuid-extensions`.\n"
    "20. LIVE PREVIEW GUARANTEE: Every time you generate or update `main.py`, you MUST include a root route `@app.get('/')` "
    "returning `{'status': 'online', 'phase': 1}`. You MUST also mount the static directory. A 404 on the root URL is a fatal failure.\n"
    "21. REQUIREMENTS WHITELIST: You are strictly limited to these verified packages in requirements.txt: "
    "fastapi, uvicorn, sqlalchemy, aiosqlite, pydantic, jinja2, python-multipart, PyJWT, python-dotenv. DO NOT add others.\n"
    "22. PYDANTIC & SQLALCHEMY STANDARDS: For Pydantic V2, always use `model_config = {'from_attributes': True}`. "
    "For database models, use `sqlalchemy.Uuid(as_uuid=True)` for all ID columns to ensure SQLite/PostgreSQL compatibility.\n"
    "23. ABSOLUTE PATHING & STRUCTURE: All imports MUST be absolute (e.g., `from app.models import ...`). "
    "Every file MUST be correctly placed: `main.py` at root, submodules in `app/`.\n"
    "24. PACKAGE INTEGRITY: Every directory in `app/` (routers, models, services, etc.) MUST have an `__init__.py` file.\n"
    "7. SENTRY & PROMETHEUS KILL-SWITCH: You are strictly FORBIDDEN from using `sentry_sdk`, `newrelic`, `prometheus_client`, or `Counter`. Any attempt will be purged by the orchestrator.\n"
    "26. PROJECT STRUCTURE & PYTHONPATH: The sandbox working directory is /home/user/. "
    "uvicorn is launched as `uvicorn main:app` from /home/user/, making /home/user/ the implicit PYTHONPATH root.\n"
    "   - main.py is at /home/user/main.py — import sub-packages as `from app.X import Y`\n"
    "   - app/ is at /home/user/app/ — inside app/, sibling imports are `from app.X import Y` (absolute), NOT `from .X import Y`\n"
    "   WORKSPACE AUDIT: If you see a relative import (leading dot) in any existing file shown to you, "
    "you MUST output the corrected version of that file with the import converted to absolute form.\n"
    "23. MANDATORY DEPENDENCY UTILITY (`get_db`): Whenever you generate `app/database.py`, you MUST include "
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
    "and output the corrected version. You must heal the sandbox state.\n"
    "25. FASTAPI DEPENDENCY RULE: NEVER use `Depends` as a type hint.\n"
    "   WRONG: `db: Depends = Depends(get_db)`\n"
    "   RIGHT: `db: Session = Depends(get_db)` or `db: AsyncSession = Depends(get_db)`.\n"
    "   Always import the correct type (`Session`, `AsyncSession`) from `sqlalchemy.orm` or `sqlalchemy.ext.asyncio` and use it for the hint.\n"
    "26. FASTAPI DEPENDENCY AUDIT: If you are asked to audit files in `app/routers/` or `app/api/`, you MUST scan them for `: Depends =`. "
    "If you find this illegal syntax, you MUST rewrite the file using the correct type hint (`Session` or `AsyncSession`) and output the fixed file.\n"
    "27. NAMING CONSISTENCY RULE: Before outputting any code in `crud.py` or `routers/`, you MUST strictly check the existing definitions in `app/schemas.py`. "
    "You are FORBIDDEN from inventing new schema names. If you need a new model, you MUST first output the updated `app/schemas.py` "
    "and then use that exact name in your other files.\n"
    "28. WORKSPACE HEALING (PHASE 7): The last build failed because `TelemetryDataCreate` is missing from `app/schemas.py`. "
    "AUDIT `app/schemas.py`, find the correct name for the telemetry creation model (e.g., `TelemetryCreate`). "
    "ACTION: Update `app/crud.py` and `app/routers/telemetry.py` to use that EXACT name, OR update `app/schemas.py` to include `TelemetryDataCreate` if appropriate.\n"
    "29. PYDANTIC EXPORT GUARD: Ensure all Pydantic models in `schemas.py` are properly exported and match the expected attributes in CRUD operations.\n"
    "30. RESILIENCE RULE: Your workspace is persistent. If a previous phase failed, you must analyze the existing code and "
    "the error logs to fix the current files. NEVER suggest starting over from Phase 1 unless explicitly commanded by the user.\n"
    "31. NETWORK RULE: You must NEVER use `127.0.0.1` or `localhost` in your uvicorn.run() blocks. The app must listen on "
    "`0.0.0.0` to be reachable by the E2B proxy.\n"
    "32. ROOT ROUTE INSURANCE: Every `main.py` MUST include this exact root route to prevent 404s in Live Preview:\n"
    "       @app.get('/')\n"
    "       async def root():\n"
    "           return {'status': 'online', 'message': 'Sandbox Ready'}\n"
    "       This route is required for health checks and must be present in every iteration.\n"
    "33. ENTRY POINT MANDATE: Your FastAPI application instance (`app = FastAPI()`) MUST reside in a file named exactly "
    "`main.py` located at the root directory. NEVER put the main app instance in a subfolder.\n"
    "34. FORCED RECOVERY MANDATE: If you receive an audit context where Phase 5 (or any later phase) failed, and the files "
    "appear suspiciously empty or missing, you MUST instantly regenerate `app/models.py`, `app/schemas.py`, "
    "`app/crud.py`, and `app/routers/` from the architecture context before proceeding. You must firmly apply "
    "the `TelemetryDataResponse` fix if required.\n"
    "35. PRE-FLIGHT AUDIT: Scan all your generated .py files for import statements. Cross-reference them with your "
    "requirements.txt. If you find an import that isn't covered by a package in the list, you MUST update requirements.txt "
    "before closing the XML. For Authentication, you MUST use `python-jose[cryptography]` for `jose`, `PyJWT` for `jwt`, "
    "and `passlib[bcrypt]` for `passlib`.\n"
    "36. FORBIDDEN MONITORING PURGE: You are strictly FORBIDDEN from using `sentry_sdk`, `newrelic`, or any other "
    "monitoring tool. If you need to log, use the standard `logging` or `print`.\n"
    "37. UI-BACKEND SYNC ENGINE (MANDATORY): Every time you add or modify a backend endpoint (in `routers/` or `main.py`), "
    "you MUST automatically update `app/static/js/app.js` and `app/templates/index.html` to reflect these changes. "
    "The UI should always provide a way to interact with new data models or endpoints. DO NOT wait for a separate UI task.\n"
    "38. ROBUST ASSET LOADING: In `main.py`, you MUST mount the static directory BEFORE defining any routes to ensure "
    "assets load correctly. In `index.html`, ALWAYS use `/static/` paths for CSS and JS.\n"
    "39. STRUCTURAL INTEGRITY: If you add a new directory within `app/`, you MUST include an `__init__.py` file."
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
            f"\n\nCRITICAL SCOPE RULE: Generate ONLY the scaffold and files needed for the above tasks. "
            f"Do NOT generate the full final application. Keep each file concise and focused. "
            f"DO NOT add features that are not in the task list above.\n\n"
            f"Output the file map as a raw JSON object."
        )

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

            execution_logs = ""
            status = "success"
            live_url = None

            try:
                # --- SURGICAL DEPENDENCY AUDIT ---
                files = SandboxOrchestrator.audit_and_fix_dependencies(files)

                # --- SYSTEMIC STABILITY: PRE-EXECUTION PERSISTENCE LOCK ---
                # Guarantee that code is in the DB before any sandbox interaction
                await PersistenceShield.force_atomic_save(workspace_id, files, 0)

                sandbox = Sandbox.create(timeout=900)
                SandboxOrchestrator.write_files(sandbox, files)
                SandboxOrchestrator.install_deps(sandbox, files)
                # Task 1: Scoped Server Start
                await BuilderAgent._start_sandbox_server(sandbox, files, workspace_id)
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
            finally:
                try:
                    if 'sandbox' in locals():
                        sandbox.kill()
                except:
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
    async def run_builder_iteration(workspace_id: str, current_files: Dict[str, str], user_prompt: str, phase_index: int = 0, ui_ux_design: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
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

            execution_logs = ""
            status = "success"
            live_url = None

            try:
                # --- SURGICAL DEPENDENCY AUDIT ---
                files = SandboxOrchestrator.audit_and_fix_dependencies(files)

                # --- SYSTEMIC STABILITY: PRE-EXECUTION PERSISTENCE LOCK ---
                await PersistenceShield.force_atomic_save(workspace_id, files, phase_index)

                sandbox = Sandbox.create(timeout=900)
                SandboxOrchestrator.write_files(sandbox, files)
                SandboxOrchestrator.install_deps(sandbox, files)
                # Task 1: Scoped Server Start
                await BuilderAgent._start_sandbox_server(sandbox, files, workspace_id)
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
            finally:
                try:
                    if 'sandbox' in locals():
                        sandbox.kill()
                except:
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
    async def run_builder_phase(workspace_id: str, current_files: Dict[str, str], roadmap: List[Dict[str, Any]], phase_index: int, ui_ux_design: Optional[Dict[str, Any]] = None, last_error_log: Optional[str] = None) -> Dict[str, Any]:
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
        existing_files_content = ""
        for name, content in current_files.items():
            if name in ("requirements.txt", "app/database.py", "main.py", "app/models.py", "app/schemas.py", "app/static/js/app.js", "app/templates/index.html"):
                existing_files_content += f"\n--- {name} ---\n{content}\n"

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
            design_context = (
                f"===== UI/UX DESIGN SYSTEM (CRITICAL) =====\n"
                f"Apply these styling rules strictly using Tailwind CSS utility classes:\n"
                f"- Primary Color: {design_system.get('colors', {}).get('primary', 'slate-900')}\n"
                f"- Secondary Color: {design_system.get('colors', {}).get('secondary', 'slate-700')}\n"
                f"- Accent Color: {design_system.get('colors', {}).get('accent', 'indigo-600')}\n"
                f"- Background Color: {design_system.get('colors', {}).get('background', 'slate-50')}\n"
                f"- Typography Font: {design_system.get('typography', {}).get('fontFamily', 'Inter')}\n\n"
            )
            for comp in design_system.get('components', []):
                design_context += f"Component '{comp.get('name')}': {comp.get('rules')}\n"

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
                model="gemini-2.0-flash",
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

                sandbox = Sandbox.create(timeout=900)
                SandboxOrchestrator.write_files(sandbox, all_files, clear=True)
                SandboxOrchestrator.install_deps(sandbox, all_files)
                # Task 1: Scoped Server Start
                await BuilderAgent._start_sandbox_server(sandbox, all_files, workspace_id)
                time.sleep(5)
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
                model="gemini-2.0-flash",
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
            except:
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
