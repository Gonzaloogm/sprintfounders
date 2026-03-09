"""
builder_agent.py
─────────────────────────────────────────────────────────────────────────────
MVP Builder Agent powered by E2B Cloud Sandboxing.
Generates a Python/FastAPI PoC from architecture data and executes it.
"""

import os
import json
from google import genai
from e2b_code_interpreter import Sandbox
from pydantic import BaseModel
import time
from typing import Dict, Any, Optional, List

# ─── System Prompt ────────────────────────────────────────────────────────────

_BUILDER_SYSTEM_PROMPT = (
    "You are an Expert Full-Stack Python Engineer specializing in Rapid Prototyping. "
    "Your goal is to take a startup idea and its Product Architecture and generate "
    "a complete, functional, and beautiful Proof of Concept (PoC) FastAPI application.\n\n"
    "INSTRUCTIONS:\n"
    "1. Use FastAPI for the API framework.\n"
    "2. Use SQLite as an in-memory database (using SQLAlchemy or similar) to store data.\n"
    "3. Implement the core data models and API endpoints mentioned in the architecture.\n"
    "4. CRITICAL: You MUST include a root GET '/' endpoint that returns an `HTMLResponse`. "
    "This response must contain a complete, modern, and beautiful frontend UI (using Tailwind CSS via CDN and vanilla JavaScript) "
    "that interacts with your API endpoints. The UI should be polished and intuitive.\n"
    "5. THE APPLICATION MUST BE FULLY SELF-CONTAINED in 100% Python. Include all necessary imports.\n"
    "6. CRITICAL DESIGN ENFORCEMENT: You must strictly apply the provided UI/UX Design System (if available) to all HTML/React/Tailwind code you generate. "
    "Use the exact hex colors (e.g., via Tailwind arbitrary values like bg-[#xxxxxx]), the exact typography, and the exact component class strings provided. "
    "The output must look premium, modern, and cohesive.\n"
    "7. CRITICAL FASTAPI RULE: NEVER use SQLAlchemy database models as response_model in your endpoints. You MUST ALWAYS create and use separate Pydantic schemas (inheriting from BaseModel, e.g., UserResponse) for API input/output validation.\n"
    "8. OUTPUT FORMAT: You MUST output a structured JSON object representing the file system. "
    "The keys must be the exact file paths (e.g., 'main.py', 'models.py', 'schemas.py'), and the values must be the raw code for those files. "
    "The 'main.py' file must contain the FastAPI app and the root GET '/' endpoint. "
    "DO NOT include markdown blocks, explanations, or any text outside the JSON object."
)

# ─── Builder Function ─────────────────────────────────────────────────────────

async def run_builder(workspace_id: str, raw_idea: str, architecture_data: Dict[str, Any], ui_ux_design: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Generates and executes a PoC script in an E2B Sandbox.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    # 1. Prepare Prompt
    prompt = (
        f"STARTUP IDEA: {raw_idea}\n\n"
        f"PRODUCT ARCHITECTURE:\n{json.dumps(architecture_data, indent=2)}\n\n"
        f"UI/UX DESIGN SYSTEM:\n{json.dumps(ui_ux_design, indent=2) if ui_ux_design else 'No specific design system provided. Use premium modern SaaS defaults.'}\n\n"
        f"Write the self-contained FastAPI PoC script now."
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
        # Remove potential markdown code fences
        if raw_response.startswith("```json"):
            raw_response = raw_response[7:-3].strip()
        elif raw_response.startswith("```"):
            raw_response = raw_response[3:-3].strip()

        try:
            files = json.loads(raw_response)
        except Exception as e:
            print(f"JSON Parsing failed: {e}. Fallback to flat string.")
            files = {"main.py": raw_response}

        # 3. Execute in E2B Sandbox
        execution_logs = ""
        status = "success"
        live_url = None
        
        try:
            sandbox = Sandbox.create(timeout=900)
            
            # Install dependencies
            print(f"Installing dependencies in E2B Sandbox for Workspace {workspace_id}...")
            sandbox.commands.run("pip install fastapi pydantic httpx sqlalchemy uvicorn email-validator")
            
            # Write EVERY file to the filesystem
            for filepath, content in files.items():
                print(f"Writing {filepath}...")
                # Ensure directory exists if path contains '/'
                if "/" in filepath:
                    dir_path = "/".join(filepath.split("/")[:-1])
                    sandbox.commands.run(f"mkdir -p {dir_path}")
                sandbox.files.write(filepath, content)
            
            # Run uvicorn in background
            sandbox.commands.run("uvicorn main:app --host 0.0.0.0 --port 8000 > server.log 2>&1", background=True)
            
            time.sleep(3)
            server_logs = sandbox.files.read("server.log")
            
            if "Traceback" in server_logs or "Error" in server_logs:
                execution_logs = f"--- SERVER CRASHED ON STARTUP ---\n{server_logs}"
                status = "failed"
            else:
                live_url = f"https://{sandbox.get_host(8000)}"
                execution_logs = f"--- SERVER STATUS ---\nRunning successfully. Live URL: {live_url}\n\n--- SERVER LOGS ---\n{server_logs}"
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
            "generated_code": files.get("main.py", ""), # Keep for legacy compat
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
        f"Rewrite the ENTIRE file system JSON object to incorporate these changes. "
        f"Maintain all existing functionality unless explicitly asked to change it. "
        f"CRITICAL: You MUST strictly apply the UI/UX Design System provided. "
        f"Ensure the GET '/' root endpoint in 'main.py' still returns a beautiful HTMLResponse.\n"
        f"OUTPUT ONLY THE JSON OBJECT. No markdown blocks or explanations."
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
        if raw_response.startswith("```json"):
            raw_response = raw_response[7:-3].strip()
        elif raw_response.startswith("```"):
            raw_response = raw_response[3:-3].strip()

        try:
            files = json.loads(raw_response)
        except Exception as e:
            print(f"Iteration JSON Parsing failed: {e}. Fallback to flat string.")
            files = {"main.py": raw_response}

        # 3. Execute in Persistent E2B Sandbox
        execution_logs = ""
        status = "success"
        live_url = None
        
        try:
            sandbox = Sandbox.create(timeout=900)
            print(f"Installing dependencies for Iteration in Workspace {workspace_id}...")
            sandbox.commands.run("pip install fastapi pydantic httpx sqlalchemy uvicorn email-validator")
            
            # Write EVERY file
            for filepath, content in files.items():
                if "/" in filepath:
                    dir_path = "/".join(filepath.split("/")[:-1])
                    sandbox.commands.run(f"mkdir -p {dir_path}")
                sandbox.files.write(filepath, content)
            
            # Run uvicorn in background
            sandbox.commands.run("uvicorn main:app --host 0.0.0.0 --port 8000 > server.log 2>&1", background=True)
            
            time.sleep(3)
            server_logs = sandbox.files.read("server.log")
            
            if "Traceback" in server_logs or "Error" in server_logs:
                execution_logs = f"--- SERVER CRASHED ON STARTUP ---\n{server_logs}"
                status = "failed"
            else:
                live_url = f"https://{sandbox.get_host(8000)}"
                execution_logs = f"--- SERVER STATUS ---\nServer started successfully with modifications. Live URL: {live_url}\n\n--- SERVER LOGS ---\n{server_logs}"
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
    Executes a specific phase of the product roadmap, integrating it into the existing codebase.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    phase = roadmap[phase_index]
    phase_name = phase.get("phase_name", f"Phase {phase_index + 1}")
    key_tasks = phase.get("key_tasks", [])

    # Handle legacy string current_files
    if isinstance(current_files, str):
        current_files = {"main.py": current_files}

    # 1. Prepare Phased Prompt
    phased_prompt = (
        f"You are an Expert Full-Stack Python Engineer. Below is the current codebase as a JSON object.\n\n"
        f"CURRENT CODEBASE:\n{json.dumps(current_files, indent=2)}\n\n"
        f"UI/UX DESIGN SYSTEM:\n{json.dumps(ui_ux_design, indent=2) if ui_ux_design else 'Keep existing design or use premium modern SaaS defaults.'}\n\n"
        f"YOUR TASK: Implement {phase_name}.\n"
        f"STRICT REQUIREMENTS FOR THIS PHASE:\n" + "\n".join([f"- {task}" for task in key_tasks]) + "\n\n"
        f"Integrate these new features flawlessly into the existing codebase JSON while strictly following the UI/UX Design System. "
        f"Maintain all existing functionality. Ensure the GET '/' root endpoint in 'main.py' still returns beautiful HTMLResponse.\n"
        f"OUTPUT ONLY THE JSON OBJECT. No markdown blocks or explanations."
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
                "status": "failed"
            }

        raw_response = response.text.strip()
        if raw_response.startswith("```json"):
            raw_response = raw_response[7:-3].strip()
        elif raw_response.startswith("```"):
            raw_response = raw_response[3:-3].strip()

        try:
            files = json.loads(raw_response)
        except Exception as e:
            print(f"Phased JSON Parsing failed: {e}. Fallback to flat string.")
            files = {"main.py": raw_response}

        # 3. Execute in E2B Sandbox
        execution_logs = ""
        status = "success"
        live_url = None
        
        try:
            sandbox = Sandbox.create(timeout=900)
            print(f"Installing dependencies for {phase_name} in Workspace {workspace_id}...")
            sandbox.commands.run("pip install fastapi pydantic httpx sqlalchemy uvicorn email-validator")
            
            # Write EVERY file
            for filepath, content in files.items():
                if "/" in filepath:
                    dir_path = "/".join(filepath.split("/")[:-1])
                    sandbox.commands.run(f"mkdir -p {dir_path}")
                sandbox.files.write(filepath, content)
            
            # Run uvicorn in background
            sandbox.commands.run("uvicorn main:app --host 0.0.0.0 --port 8000 > server.log 2>&1", background=True)
            
            time.sleep(3)
            server_logs = sandbox.files.read("server.log")
            
            if "Traceback" in server_logs or "Error" in server_logs:
                execution_logs = f"--- SERVER CRASHED ON STARTUP ---\n{server_logs}"
                status = "failed"
            else:
                live_url = f"https://{sandbox.get_host(8000)}"
                execution_logs = f"--- SERVER STATUS ---\nSuccessfully implemented {phase_name}. Live URL: {live_url}\n\n--- SERVER LOGS ---\n{server_logs}"
                status = "success"

        except Exception as e:
            execution_logs = f"E2B Cloud Phased Build failed: {str(e)}"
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
