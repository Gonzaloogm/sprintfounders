import re

with open('frontend/app/workspace/[id]/page.tsx', 'r') as f:
    content = f.read()

# Replace headers: { "Content-Type": "application/json" } with headers: { "Content-Type": "application/json", ...authHeaders }
content = content.replace(
    'headers: { "Content-Type": "application/json" }',
    'headers: { "Content-Type": "application/json", ...authHeaders }'
)

# Replace headers: { "Accept": "application/json" }
content = content.replace(
    'headers: { "Accept": "application/json" }',
    'headers: { "Accept": "application/json", ...authHeaders }'
)

with open('frontend/app/workspace/[id]/page.tsx', 'w') as f:
    f.write(content)

