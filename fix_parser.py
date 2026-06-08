import re

with open("frontend/app/workspace/[id]/page.tsx", "r") as f:
    content = f.read()

# 1. Fix renderMvpScope
old_details = """            // First show the summary
            if (mvp?.summary) {
                lines.push(`> ${mvp.summary}\\n`);
            }
            
            // full_details can be a string (possibly JSON) or object
            let details = mvp?.full_details;"""

new_details = """            // First show the summary
            if (mvp?.summary) {
                lines.push(`> ${mvp.summary}\\n`);
            }
            
            // full_details can be a string (possibly JSON) or object
            let details = mvp?.full_details ?? mvp;
            if (details && typeof details === 'object' && details.summary) {
                details = { ...details };
                delete details.summary;
            }"""

if old_details in content:
    content = content.replace(old_details, new_details)
else:
    print("WARNING: old_details not found")

# 2. Fix nested object parsing in renderMvpScope
old_nested = """                    if (Array.isArray(subVal)) {
                        subVal.forEach((item: string | any) => {
                        if (typeof item === 'string') {
                            lines.push(`- ${item.replace(/\\n/g, ' ').trim()}`);
                        }
                        });
                    } else {
                        lines.push(String(subVal));
                    }"""

new_nested = """                    if (Array.isArray(subVal)) {
                        subVal.forEach((item: string | any) => {
                        if (typeof item === 'string') {
                            lines.push(`- ${item.replace(/\\n/g, ' ').trim()}`);
                        } else if (typeof item === 'object') {
                            lines.push(`- ${JSON.stringify(item)}`);
                        }
                        });
                    } else if (typeof subVal === 'object') {
                        Object.entries(subVal).forEach(([k, v]) => {
                           lines.push(`- **${k}**: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
                        });
                    } else {
                        lines.push(String(subVal));
                    }"""

if old_nested in content:
    content = content.replace(old_nested, new_nested)
else:
    print("WARNING: old_nested not found")

# 3. Fix happy_path in User Flows
old_steps = """                    // Steps can be in many formats
                    const steps = flow.steps 
                    ?? flow.journey_steps 
                    ?? flow.actions 
                    ?? flow.flow_steps
                    ?? [];"""

new_steps = """                    // Steps can be in many formats
                    const steps = flow.happy_path
                    ?? flow.steps 
                    ?? flow.journey_steps 
                    ?? flow.actions 
                    ?? flow.flow_steps
                    ?? [];"""

if old_steps in content:
    content = content.replace(old_steps, new_steps)
else:
    print("WARNING: old_steps not found")

with open("frontend/app/workspace/[id]/page.tsx", "w") as f:
    f.write(content)

print("Parser fixed.")
