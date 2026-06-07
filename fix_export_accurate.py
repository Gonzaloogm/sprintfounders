import sys

with open('frontend/components/dashboard/SprintBoard.tsx', 'r') as f:
    lines = f.readlines()

# Extract buildAIContext (lines 538 to 743 => index 537 to 743)
buildAIContext_code = "".join(lines[537:743])

# Extract handleExportBusinessReport (lines 863 to 1091 => index 862 to 1091)
biz_code = "".join(lines[862:1091])

# Extract handleExportAIContext (lines 1093 to 1117 => index 1092 to 1117)
ai_code = "".join(lines[1092:1117])

# Modify them
biz_code = biz_code.replace('const handleExportBusinessReport = () => {', "const handleExportBusinessReport = () => {\n        console.log('EXPORT TRIGGERED, workspace:', workspace);")
biz_code = biz_code.replace('const ws = {\n            name: workspaceName,\n            raw_idea: rawIdea,\n            market_research: marketResearch,\n            financial_model: financialModel,\n            vc_analysis: vcAnalysis,\n            product_architecture: productArchitecture,\n            ui_ux_design: uiUXDesign,\n            builder_data: builderData\n        };', 'const ws = workspace;')

ai_code = ai_code.replace('const handleExportAIContext = () => {', "const handleExportAIContext = () => {\n        console.log('EXPORT TRIGGERED, workspace:', workspace);")
ai_code = ai_code.replace('const workspaceObj = {\n            id,\n            raw_idea: rawIdea,\n            market_research: marketResearch,\n            financial_model: financialModel,\n            vc_analysis: vcAnalysis,\n            product_architecture: productArchitecture,\n            ui_ux_design: uiUXDesign,\n            builder_data: builderData\n        };', 'const workspaceObj = workspace;')
ai_code = ai_code.replace('const exportName = workspaceName || rawIdea || "SprintFounders Project";', 'const exportName = workspace?.name || workspace?.raw_idea || "SprintFounders Project";')

functions_to_insert = buildAIContext_code + '\n' + biz_code + '\n' + ai_code + '\n\n'

with open('frontend/app/workspace/[id]/page.tsx', 'r') as f:
    page_content = f.read()

page_content = page_content.replace('    if (loading) {', functions_to_insert + '    if (loading) {')

page_content = page_content.replace('onExportBusinessReport={() => (sprintBoardRef.current as any)?.handleExportBusinessReport()}', 'onExportBusinessReport={() => handleExportBusinessReport()}')
page_content = page_content.replace('onExportAIContext={() => (sprintBoardRef.current as any)?.handleExportAIContext()}', 'onExportAIContext={() => handleExportAIContext()}')

with open('frontend/app/workspace/[id]/page.tsx', 'w') as f:
    f.write(page_content)

print("Insertion to page.tsx done")
