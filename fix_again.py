import re

with open("frontend/app/workspace/[id]/page.tsx", "r") as f:
    content = f.read()

# 1. Add warning for missing schema
old_schema_end = """            }
            // Case 3: unknown structure — dump as JSON with comment
            else {
                lines.push('```json');
                lines.push('// Database schema (structured format):');
                lines.push(JSON.stringify(schema, null, 2));
                lines.push('```\\n');
            }
        }

        // API ENDPOINTS"""

new_schema_end = """            }
            // Case 3: unknown structure — dump as JSON with comment
            else {
                lines.push('```json');
                lines.push('// Database schema (structured format):');
                lines.push(JSON.stringify(schema, null, 2));
                lines.push('```\\n');
            }
        } else {
            lines.push('\\n## DATABASE SCHEMA\\n');
            lines.push('> **WARNING**: No database schema was generated. Please ensure the Architect agent is functioning properly.\\n');
        }

        // API ENDPOINTS"""

if old_schema_end in content:
    content = content.replace(old_schema_end, new_schema_end)
else:
    print("WARNING: old_schema_end not found")


# 2. Refactor renderMvpScope to aggressively JSON.parse() on mvp_scope payload
old_render = """        const renderMvpScope = (arch: any): string => {
            if (!arch) return '';
            const lines: string[] = [];
            
            const mvp = arch.mvp_scope;
            
            // First show the summary
            if (mvp?.summary) {
                lines.push(`> ${mvp.summary}\\n`);
            }
            
            // full_details can be a string (possibly JSON) or object
            let details = mvp?.full_details ?? mvp;
            if (details && typeof details === 'object' && details.summary) {
                details = { ...details };
                delete details.summary;
            }
            
            // If it's a JSON string, parse it
            if (typeof details === 'string') {
                try {
                details = JSON.parse(details);
                } catch {
                // Not JSON, render as plain text
                lines.push(details + '\\n');
                return lines.join('\\n');
                }
            }"""

new_render = """        const renderMvpScope = (arch: any): string => {
            if (!arch || !arch.mvp_scope) return '';
            const lines: string[] = [];
            
            let mvp = arch.mvp_scope;
            
            // Task 2: Parse the Raw JSON in MVP SCOPE
            if (typeof mvp === 'string') {
                try {
                    mvp = JSON.parse(mvp);
                } catch (e) {
                    lines.push(mvp + '\\n');
                    return lines.join('\\n');
                }
            }
            
            // First show the summary
            if (mvp?.summary) {
                lines.push(`> ${mvp.summary}\\n`);
            }
            
            // extract details
            let details = mvp?.full_details ?? mvp;
            
            // If details is a string, parse it
            if (typeof details === 'string') {
                try {
                    details = JSON.parse(details);
                } catch {
                    lines.push(details + '\\n');
                    return lines.join('\\n');
                }
            }
            
            if (details && typeof details === 'object' && details.summary) {
                details = { ...details };
                delete details.summary;
            }"""

if old_render in content:
    content = content.replace(old_render, new_render)
else:
    print("WARNING: old_render not found")


with open("frontend/app/workspace/[id]/page.tsx", "w") as f:
    f.write(content)

print("Mutations applied.")
