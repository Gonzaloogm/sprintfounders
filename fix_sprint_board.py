import re

with open('frontend/components/dashboard/SprintBoard.tsx', 'r') as f:
    sb_content = f.read()

# Remove buildBusinessReport
sb_content = re.sub(r'    const buildBusinessReport = \(.*?\): string => \{.*?\n    \};\n', '', sb_content, flags=re.DOTALL)

# Remove handleExportBusinessReport
sb_content = re.sub(r'    const handleExportBusinessReport = \(\) => \{.*?\n    \};\n', '', sb_content, flags=re.DOTALL)

# Remove handleExportAIContext
sb_content = re.sub(r'    const handleExportAIContext = \(\) => \{.*?\n    \};\n', '', sb_content, flags=re.DOTALL)

# Remove them from useImperativeHandle
sb_content = sb_content.replace('handleExportBusinessReport: () => handleExportBusinessReport(),', '')
sb_content = sb_content.replace('handleExportAIContext: () => handleExportAIContext(),', '')

with open('frontend/components/dashboard/SprintBoard.tsx', 'w') as f:
    f.write(sb_content)

print("Done removing from SprintBoard.tsx")
