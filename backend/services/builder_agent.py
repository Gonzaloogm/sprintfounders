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
    "You are an Expert Full-Stack Python Engineer specializing in Rapid Prototyping. "
    "Your goal is to take a startup idea and its Product Architecture and generate "
    "a complete, functional, and beautiful Proof of Concept (PoC) FastAPI application.\n\n"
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
    "12. NO POSTGRES by default. Use SQLite with synchronous SQLAlchemy unless the tech stack explicitly says PostgreSQL.\n"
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
    "      engine = create_engine('sqlite:///./sandbox.db', connect_args={'check_same_thread': False})"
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

async def run_builder_phase(workspace_id: str, current_files: Dict[str, str], roadmap: List[Dict[str, Any]], phase_index: int, ui_ux_design: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Executes a specific phase of the roadmap. Generates ONLY the delta files for
    this phase (not the full repo) and merges them into the existing codebase.
    Does NOT wipe the sandbox — preserves existing files from previous phases.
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

    # Send only existing file paths (not content) to keep prompt small
    existing_file_paths = sorted(current_files.keys())

    # 1. Prepare Phased Prompt — delta output only
    phased_prompt = (
        f"You are an Expert Full-Stack Python Engineer working on an existing FastAPI project.\n\n"
        f"EXISTING FILES IN THE PROJECT (already on disk — do NOT re-output unchanged files):\n"
        + "\n".join(f"  - {p}" for p in existing_file_paths) +
        f"\n\n=== YOUR CURRENT TASK: {phase_name} (Phase {phase_index + 1}) ===\n"
        f"Description: {phase_description}\n\n"
        f"Task List (implement ALL of these and ONLY these):\n"
        + "\n".join(f"  - {t}" for t in key_tasks) +
        f"\n\nCRITICAL SCOPE RULE: Output ONLY the new or modified files required for the tasks above. "
        f"Do NOT re-output unchanged existing files. "
        f"If you modify an existing file, output the complete updated version of that file ONLY.\n"
        f"OUTPUT ONLY THE RAW JSON OBJECT of delta files. No markdown, no explanations."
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
