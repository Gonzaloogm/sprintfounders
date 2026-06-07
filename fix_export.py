import re

# 1. Read SprintBoard.tsx to extract the functions
with open('frontend/components/dashboard/SprintBoard.tsx', 'r') as f:
    sb_content = f.read()

# Extract buildAIContext
build_match = re.search(r'(    const buildAIContext = \(workspace: any, name: string\): string => \{.*?    \};)\n', sb_content, re.DOTALL)
build_code = build_match.group(1)

# Extract handleExportBusinessReport
biz_match = re.search(r'(    const handleExportBusinessReport = \(\) => \{.*?    \};)\n', sb_content, re.DOTALL)
biz_code = biz_match.group(1)

# Extract handleExportAIContext
ai_match = re.search(r'(    const handleExportAIContext = \(\) => \{.*?    \};)\n', sb_content, re.DOTALL)
ai_code = ai_match.group(1)

# 2. Modify them to use workspace state directly, and add console.log
biz_code = biz_code.replace('const handleExportBusinessReport = () => {', "const handleExportBusinessReport = () => {\n        console.log('EXPORT TRIGGERED, workspace:', workspace);")
biz_code = biz_code.replace('const ws = {\n            name: workspaceName,\n            raw_idea: rawIdea,\n            market_research: marketResearch,\n            financial_model: financialModel,\n            vc_analysis: vcAnalysis,\n            product_architecture: productArchitecture,\n            ui_ux_design: uiUXDesign,\n            builder_data: builderData\n        };', 'const ws = workspace;')

ai_code = ai_code.replace('const handleExportAIContext = () => {', "const handleExportAIContext = () => {\n        console.log('EXPORT TRIGGERED, workspace:', workspace);")
ai_code = ai_code.replace('const workspaceObj = {\n            id,\n            raw_idea: rawIdea,\n            market_research: marketResearch,\n            financial_model: financialModel,\n            vc_analysis: vcAnalysis,\n            product_architecture: productArchitecture,\n            ui_ux_design: uiUXDesign,\n            builder_data: builderData\n        };', 'const workspaceObj = workspace;')
ai_code = ai_code.replace('const exportName = workspaceName || rawIdea || "SprintFounders Project";', 'const exportName = workspace?.name || workspace?.raw_idea || "SprintFounders Project";')

functions_to_insert = f"{build_code}\n\n{biz_code}\n\n{ai_code}\n\n"

# 3. Insert into page.tsx
with open('frontend/app/workspace/[id]/page.tsx', 'r') as f:
    page_content = f.read()

page_content = page_content.replace('    if (loading) {', functions_to_insert + '    if (loading) {')

# 4. Update Header props in page.tsx
page_content = page_content.replace('onExportBusinessReport={() => (sprintBoardRef.current as any)?.handleExportBusinessReport()}', 'onExportBusinessReport={() => handleExportBusinessReport()}')
page_content = page_content.replace('onExportAIContext={() => (sprintBoardRef.current as any)?.handleExportAIContext()}', 'onExportAIContext={() => handleExportAIContext()}')

with open('frontend/app/workspace/[id]/page.tsx', 'w') as f:
    f.write(page_content)

# 5. Remove from SprintBoard.tsx (optional but cleaner)
sb_content = sb_content.replace(build_code + '\n', '')
sb_content = sb_content.replace(biz_code + '\n', '')
sb_content = sb_content.replace(ai_code + '\n', '')
sb_content = sb_content.replace('handleExportBusinessReport: () => handleExportBusinessReport(),', '')
sb_content = sb_content.replace('handleExportAIContext: () => handleExportAIContext(),', '')

with open('frontend/components/dashboard/SprintBoard.tsx', 'w') as f:
    f.write(sb_content)

print("Done")
