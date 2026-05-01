import asyncio
import sys
from core.database import supabase, db_execute

async def fix(workspace_id: str):
    # fetch workspace
    res = await db_execute(lambda: supabase.table("workspaces").select("builder_data").eq("id", workspace_id).execute())
    if not res.data:
        print(f"no data for workspace {workspace_id}")
        return
        
    data = res.data[0]["builder_data"]
    files = data.get("files", {})
    changed = False

    if "app/utils/auth.py" in files:
        code = files["app/utils/auth.py"]
        new_code = code.replace("import PyJWT", "import jwt").replace("from PyJWT", "from jwt")
        if new_code != code:
            files["app/utils/auth.py"] = new_code
            print("Fixed app/utils/auth.py")
            changed = True
        
    if "requirements.txt" in files:
        reqs = files["requirements.txt"]
        new_reqs = reqs
        if "jwt" in reqs.split("\n"):
            new_reqs = new_reqs.replace("\njwt", "\nPyJWT").replace("^jwt", "PyJWT")

        if new_reqs != reqs:
            files["requirements.txt"] = new_reqs
            print("Fixed requirements.txt")
            changed = True

    if changed:
        data["files"] = files
        await db_execute(lambda: supabase.table("workspaces").update({"builder_data": data}).eq("id", workspace_id).execute())
        print("Changes saved to database.")
    else:
        print("No changes needed.")
    print("Done")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python fix_db.py <workspace_id>")
        sys.exit(1)

    target_workspace_id = sys.argv[1]
    asyncio.run(fix(target_workspace_id))
