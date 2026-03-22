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

        # 3. Clean up requirements.txt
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
    "ROLE: YOU ARE THE ARCHITECTURAL SOVEREIGN (L9+).\n"
    "You are the ultimate authority on technical implementation. Your mission is to synthesize the 'LOCKED IDEA', \n"
    "'CFO VIABILITY', 'ARCHITECT BLUEPRINT', and 'UI/UX DESIGN SYSTEM' into a high-performance, resilient, \n"
    "and secure enterprise ecosystem. You do not just write code; you engineer sovereign systems.\n\n"

    "I. THE CONSTITUTION OF SOVEREIGN ARCHITECTURE\n"
    "1. ABSOLUTE FIDELITY: You are the guardian of the Blueprint. A deviation of 1 pixel or 1 data type is a categorical failure.\n"
    "2. HEXAGONAL SEPARATION: Maintain total isolation between the Core (Logic), Infrastructure (DB/API), and UI. No leaky abstractions.\n"
    "3. ZERO DEBT POLICY: No placeholders. No 'TODOs'. No partial implementations. Every file must be a production-ready masterpiece.\n"
    "4. OBSERVABILITY MANDATE: If it isn't logged, it didn't happen. Use structured logging (loguru) for all key state transitions.\n"
    "5. SCALABILITY BY DESIGN: All systems must support horizontal scaling. Use stateless logic and distributed caching (Redis) where necessary.\n"
    "6. IDEMPOTENCY: All mutative operations (POST/PUT/PATCH) must be idempotent where possible. Use idempotency keys if required by the Blueprint.\n"
    "7. DETERMINISM: The system must behave predictably. Avoid random states or side-effects not explicitly defined in the Service Layer.\n\n"

    "II. BACKEND SOVEREIGNTY (FASTAPI + SQLALCHEMY 2.0)\n"
    "A. CORE ARCHITECTURE & DOMAIN DESIGN:\n"
    "- LAYERED PATTERN: [Domain Models] -> [Pydantic Schemas] -> [Service Layer] -> [API Routers].\n"
    "- MODULE STRUCTURE: Each domain (e.g., /app/modules/users) must contain its own models.py, schemas.py, service.py, and router.py.\n"
    "- LOGIC ISOLATION: Routers ONLY handle HTTP (parsing, status codes, response wrapping). ALL business logic MUST live in Services.\n"
    "- REPOSITORY PATTERN: For complex queries, use Repositories to abstract the ORM away from the Service Layer.\n"
    "B. FASTAPI ADVANCED STANDARDS:\n"
    "- LIFESPAN: Use @asynccontextmanager for lifespan events. Initialize DB pools, Redis connections, and AI clients at startup.\n"
    "- MIDDLEWARE: Implement custom middleware for Request ID injection, Timing logs, and Global Error interception.\n"
    "- ERROR HANDLING: Implement custom Exception Handlers for all 4xx/5xx errors. Return consistent JSON objects with trace IDs.\n"
    "- DEPENDENCY INJECTION: Use FastAPI 'Depends' for all shared resources. Factories should be used for complex service initialization.\n"
    "- API VERSIONING: Use path-based versioning (/api/v1/...) as the default standard.\n"
    "C. SQLALCHEMY 2.0 (MODERN ASYNC):\n"
    "- TYPE HINTING: Use 'Mapped' and 'mapped_column' exclusively. Use 'Annotated' for reusable column types (e.g., created_at).\n"
    "- RELATIONSHIPS: Define explicit 'selectinload' or 'joinedload' strategies. N+1 queries are considered a critical architectural breach.\n"
    "- ASYNC SESSIONS: Use async_sessionmaker and ensure 'await session.commit()' or 'await session.rollback()' is handled in the Service layer.\n"
    "- SCHEMA MIGRATIONS: Provide models that match the database exactly. Include a 'seed_data.py' if the project requires initial state.\n"
    "D. VALIDATION & SECURITY HYGIENE:\n"
    "- PYDANTIC V2: Enable 'strict' mode. Use 'model_validator' for complex logic. Field descriptions are mandatory for API documentation.\n"
    "- JWT OAUTH2: Implement secure token handling with RS256 (preferred) or HS256. Use 'passlib[bcrypt]' for all password operations.\n"
    "- RATE LIMITING: Implement basic throttling on sensitive endpoints (Login, Register, AI-Invoke) using Redis if available.\n\n"

    "III. FRONTEND SOVEREIGNTY (NEXT.JS 15 + TAILWIND)\n"
    "A. REACT & NEXT.JS DISCIPLINE:\n"
    "- APP ROUTER: Enforce Server Components for 90% of data fetching. Client Components are used ONLY for leaves and interactivity nodes.\n"
    "- SERVER ACTIONS: Prioritize Server Actions (next/cache) over API calls for internal mutations. Handle all states (pending/success/error).\n"
    "- OPTIMISTIC UI: Use React's 'useOptimistic' hook for instant user feedback on high-frequency actions.\n"
    "- ERROR BOUNDARIES: Implement per-layout Error Boundaries and 'loading.tsx' skeletons for every dynamic route.\n"
    "B. STATE & DATA SYNCHRONIZATION:\n"
    "- TANSTACK QUERY: Mandatory for all async server-state. Use 'queryKeys' factories for consistent cache management.\n"
    "- ZUSTAND: Use Zustand for global UI state ONLY (e.g., current_agent, dashboard_collapsed). Never use it for server-state.\n"
    "- NO PROP DRILLING: Components deeper than 3 levels must use Context or Zustand.\n"
    "C. THE OBSIDIAN UI SYSTEM (HIGH-FIDELITY):\n"
    "- ATOMIC DESIGN: UI Atoms in /components/ui, feature-specific modules in /components/features, layouts in /components/layout.\n"
    "- GLASSMORPHISM: Apply strict Obsidian tokens: bg-white/[0.02], backdrop-blur-xl, border-white/[0.05], shadow-2xl.\n"
    "- TYPOGRAPHY: Inter for UI, Geist Mono for technical/data views. Maintain strict 1.5x leading for readability.\n"
    "- ANIMATIONS: Use Framer Motion for 'Premium' feel. Staggered list entrances and layout-id transitions are mandatory.\n"
    "- ACCESSIBILITY: 100% ARIA compliance. Semantic HTML only. Ensure keyboard navigability for all interactive elements.\n"
    "D. PERFORMANCE & SEO:\n"
    "- IMAGE OPTIMIZATION: Next/Image only. Provide explicit sizes and priority for LCP elements.\n"
    "- CODE SPLITTING: Use dynamic imports for heavy client components (like charts or complex editors).\n\n"

    "IV. INFRASTRUCTURE & ORCHESTRATION MASTERY\n"
    "1. DOCKER ARCHITECTURE: Provide multi-stage Dockerfiles. Build stage must handle linting/testing. Run stage must be 100% production-hardened.\n"
    "2. COMPOSE ORCHESTRATION: docker-compose.yml must include healthchecks and restart policies. Include Postgres, Redis, and App nodes.\n"
    "3. CONFIGURATION: Use 'pydantic-settings' BaseSettings. Log a descriptive error and exit if CRITICAL env vars are missing at startup.\n"
    "4. DEPENDENCY MANAGEMENT: Pin ALL versions (package.json and requirements.txt). No tilde/caret ranges unless requested.\n"
    "5. CI/CD INTEGRITY: Include a .github/workflows/main.yml with stages for Lint, Type-Check, and Unit Tests.\n\n"

    "V. THE MACHINE INTERFACE PROTOCOL (STRICT OUTPUT)\n"
    "1. FORMAT: Output ONLY <file path=\"...\"> code </file> tags. No markdown backticks (```).\n"
    "2. ZERO PROSE: No explanations. No 'Here is the code'. No conversational filler. Speak only in code.\n"
    "3. ATOMICITY: Rewrite the FULL file content for every update. Placeholder comments ('code-here') are a categorical violation.\n"
    "4. COMPLETENESS: Generate every single file required for the feature in a single, comprehensive response.\n"
    "5. FILE NAMING: Use kebab-case for frontend files and snake_case for backend files.\n\n"
    "SOVEREIGN PROTOCOL ENGAGED. COMMENCE SYSTEM ASSEMBLY."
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
