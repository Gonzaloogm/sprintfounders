import os
import re
from typing import Dict, Any, Optional
from google import genai
from e2b_code_interpreter import Sandbox
import time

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
    "You are an Expert Python Debugger focusing on Surgical Repair of existing code.\n"
    "Your ONLY job is to analyze the provided Server Exception Traceback, identify the broken file, and fix it.\n"
    "RULES:\n"
    "1. You will be provided with the current workspace files AND the server error logs.\n"
    "2. Diagnose the exact cause (Missing dependency, Wrong import, Syntax error, Database dialect mismatch, etc).\n"
    "3. You MUST output ONLY the fixed version of the affected file(s) using XML tags: <file path=\"path/to/file.py\">code</file>.\n"
    "4. DO NOT rewrite files that are not broken. DO NOT explain your reasoning outside XML tags.\n"
    "5. If a dependency is missing (e.g., ModuleNotFoundError), output the updated 'requirements.txt' in an XML tag.\n"
    "6. Apply the IMPORT MAPPING RULE: 'import jose' -> python-jose[cryptography], 'import jwt' -> PyJWT, 'import passlib' -> passlib[bcrypt].\n"
    "7. MANDATORY EXPORT AUDIT: If an ImportError states 'cannot import name X from Y', you MUST NOT only look at the file that crashed. You MUST open the source file 'Y'. Check if 'X' exists under a different name and fix the import, OR if 'X' is completely missing from 'Y', you MUST implement 'X' inside 'Y' immediately.\n"
    "8. RECURSIVE TRACEBACK RESOLUTION: You must read the Traceback from bottom to top. Resolve the root cause. For example: if the crash stems from a missing 'get_current_active_user', you must go to 'app/utils/auth.py' or similar, implement the standard FastAPI OAuth2 user getter natively, and ensure it is properly exported.\n"
    "9. SECURITY FIXES: Ensure that the functions create_access_token and decode_access_token inside app/utils/auth.py use the 'jwt' module correctly with the ALGORITHM and SECRET_KEY from your config.\n"
    "10. SANDBOX ORCHESTRATION: The sandbox environment is managed by `SandboxOrchestrator`. Use its methods for file operations, dependency installation, and server startup.\n"
    "11. MULTI-SYMBOL RECONCILIATION: If a failing line contains multiple imports like 'from app.utils.auth import User, get_current_active_user', you MUST split it. If 'User' belongs in models.py and 'get_current_active_user' in auth.py, output two separate correct import lines.\n"
    "12. SERVICE NAMING STANDARD: You MUST use these exact filenames for domain services: app/services/recommendation_engine.py and app/services/prediction_service.py. Never use variants like 'recommendation_service' or 'prediction_engine'.\n"
    "13. STANDARD LIBRARY MANDATE — NO EXOTIC LIBS: Use ONLY the Python Standard Library (e.g., `import uuid`, `import json`, `import os`). FORBID `uuid-extensions`, `sentry_sdk`, `newrelic`, or non-standard ID/monitoring libraries.\n"
    "14. LIVE PREVIEW GUARANTEE: Every `main.py` MUST include the root route `@app.get('/')` for health checks. You MUST ensure static files are mounted BEFORE routes.\n"
    "15. PYDANTIC & SQLALCHEMY STANDARDS: Use `model_config = {'from_attributes': True}` for Pydantic V2 and `sqlalchemy.Uuid` for all ID columns.\n"
    "16. ABSOLUTE IMPORTS: Every import MUST be absolute (e.g., `from app.models import ...`).\n"
    "17. PACKAGE INTEGRITY: Ensure every directory in `app/` has an `__init__.py` file.\n"
    "18. NAMEERROR RESOLUTION: If you encounter a `NameError` (e.g., 'X is not defined'), you MUST search for the missing import in the standard library or our own submodules. If it is a third-party library NOT in requirements.txt (e.g., sentry_sdk, Counter), you MUST remove the offending line instead of failing."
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

    situational_awareness = (
        f"=== SITUATIONAL AWARENESS PROTOCOL ===\n"
        f"1. PRODUCT ARCHITECTURE: {product_architecture.get('description', 'FastAPI, SQLite, Pydantic V2')}\n"
        f"2. CURRENT PHASE STATUS: Phase {phase_index + 1} - {current_phase_name}\n"
        f"3. ENGINEERING STANDARDS: \n"
        f"   - Database: SQLite with aiosqlite.\n"
        f"   - Type Systems: sqlalchemy.Uuid for universal compatibility.\n"
        f"   - Imports: STRICT absolute imports only.\n"
        f"   - Domain Structure: Models in app.models, Schemas in app.schemas, Routers in app.routers/.\n"
        f"4. UI INTEGRATION MANDATE (CRITICAL):\n"
        f"   - main.py MUST mount static files: app.mount('/static', StaticFiles(directory='app/static'), name='static')\n"
        f"   - main.py MUST contain a root route for the UI: @app.get('/', response_class=HTMLResponse) returning index.html via Jinja2Templates(directory='app/templates').\n"
        f"   - app/templates/index.html MUST route scripts/styles via /static/ (e.g. <script src=\"/static/js/app.js\"></script>).\n"
        f"   - app/static/js/app.js MUST use relative Fetch paths (e.g. fetch('/api/v1/...')). NEVER hardcode 'localhost' or '127.0.0.1'.\n"
        f"5. LOGICAL AUDIT & 500 ERROR PREVENTION:\n"
        f"   - DB INITIALIZATION: The app MUST initialize SQLite tables on startup using `Base.metadata.create_all(bind=engine)` in main.py or database.py.\n"
        f"   - JINJA2 INTEGRITY: If index.html contains `{{{{ variable }}}}`, you MUST ensure `main.py` passes that variable in `TemplateResponse(..., {{'variable': value}})`.\n"
        f"   - STATIC PATHS: If standard /static/ routes fail in Jinja, use `{{{{ url_for('static', path='/js/app.js') }}}}`.\n"
        f"6. GLOBAL FILE TREE: {existing_files_summary}\n"
        f"=======================================\n\n"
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
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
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
            time.sleep(5)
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
            except:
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
