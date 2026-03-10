import asyncio
from lib.supabase import supabase

async def fix():
    # fetch workspace 3627422e-d302-4bc5-9767-89cb1898f425
    res = supabase.table("workspaces").select("builder_data").eq("id", "3627422e-d302-4bc5-9767-89cb1898f425").execute()
    if not res.data:
        print("no data")
        return
        
    data = res.data[0]["builder_data"]
    files = data.get("files", {})
    if "app/utils/auth.py" in files:
        code = files["app/utils/auth.py"]
        code = code.replace("import PyJWT", "import jwt")
        code = code.replace("from PyJWT", "from jwt")
        files["app/utils/auth.py"] = code
        print("Fixed app/utils/auth.py")
        
    if "requirements.txt" in files:
        reqs = files["requirements.txt"]
        if "jwt" in reqs.split("\n"):
            reqs = reqs.replace("\njwt", "\nPyJWT")
            reqs = reqs.replace("^jwt", "PyJWT")
        files["requirements.txt"] = reqs
        print("Fixed requirements.txt")

    data["files"] = files
    supabase.table("workspaces").update({"builder_data": data}).eq("id", "3627422e-d302-4bc5-9767-89cb1898f425").execute()
    print("Done")

asyncio.run(fix())
