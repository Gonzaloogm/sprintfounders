import re

with open('frontend/components/dashboard/SprintBoard.tsx', 'r') as f:
    sb_content = f.read()

# 1. Extract buildAIContext
build_match = re.search(r'(    const buildAIContext = \(workspace: any, name: string\): string => \{.*?\n    \};\n)', sb_content, re.DOTALL)
if build_match:
    buildAIContext_code = build_match.group(1)
else:
    print("Could not find buildAIContext")

# 2. Extract handleExportBusinessReport
biz_match = re.search(r'(    const handleExportBusinessReport = \(\) => \{.*?\n    \};\n)', sb_content, re.DOTALL)
if biz_match:
    biz_code = biz_match.group(1)
else:
    print("Could not find handleExportBusinessReport")

# 3. Extract handleExportAIContext
ai_match = re.search(r'(    const handleExportAIContext = \(\) => \{.*?\n    \};\n)', sb_content, re.DOTALL)
if ai_match:
    ai_code = ai_match.group(1)
else:
    print("Could not find handleExportAIContext")

# Modify them
biz_code = biz_code.replace('const handleExportBusinessReport = () => {', "const handleExportBusinessReport = () => {\n        console.log('EXPORT TRIGGERED, workspace:', workspace);")
biz_code = biz_code.replace('const ws = {\n            name: workspaceName,\n            raw_idea: rawIdea,\n            market_research: marketResearch,\n            financial_model: financialModel,\n            vc_analysis: vcAnalysis,\n            product_architecture: productArchitecture,\n            ui_ux_design: uiUXDesign,\n            builder_data: builderData\n        };', 'const ws = workspace;')

ai_code = ai_code.replace('const handleExportAIContext = () => {', "const handleExportAIContext = () => {\n        console.log('EXPORT TRIGGERED, workspace:', workspace);")
ai_code = ai_code.replace('const workspaceObj = {\n            id,\n            raw_idea: rawIdea,\n            market_research: marketResearch,\n            financial_model: financialModel,\n            vc_analysis: vcAnalysis,\n            product_architecture: productArchitecture,\n            ui_ux_design: uiUXDesign,\n            builder_data: builderData\n        };', 'const workspaceObj = workspace;')
ai_code = ai_code.replace('const exportName = workspaceName || rawIdea || "SprintFounders Project";', 'const exportName = workspace?.name || workspace?.raw_idea || "SprintFounders Project";')

functions_to_insert = buildAIContext_code + '\n' + biz_code + '\n' + ai_code + '\n\n'

with open('frontend/app/workspace/[id]/page.tsx', 'r') as f:
    page_content = f.read()

# Make sure to replace ONLY the FIRST occurrence of "    if (loading) {" inside WorkspacePage.
# A safe way is to split by "    if (loading) {" and insert.
parts = page_content.split('    if (loading) {', 1)
if len(parts) == 2:
    page_content = parts[0] + functions_to_insert + '    if (loading) {' + parts[1]
else:
    print("Could not find 'if (loading) {' in page.tsx")

page_content = page_content.replace('onExportBusinessReport={() => (sprintBoardRef.current as any)?.handleExportBusinessReport()}', 'onExportBusinessReport={() => handleExportBusinessReport()}')
page_content = page_content.replace('onExportAIContext={() => (sprintBoardRef.current as any)?.handleExportAIContext()}', 'onExportAIContext={() => handleExportAIContext()}')

with open('frontend/app/workspace/[id]/page.tsx', 'w') as f:
    f.write(page_content)

# Remove from SprintBoard.tsx (optional, let's keep them if it breaks anything, but delete the refs to avoid confusion)
# We won't delete them from SprintBoard.tsx to minimize diff size and risk. They will just be unused.

print("Insertion to page.tsx done")
