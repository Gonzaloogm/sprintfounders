# Mock AI answers

With `AI_MODE=mock`, `app.llm.generate_structured(prompt, Schema)` reads `<Schema>.json` from this
folder instead of calling Gemini. The file is validated against the schema exactly like a real
answer, so a mock that drifts from its schema fails loudly.

Each agent adds its file when it is built (for example `IdeaAnalysis.json` in T6). Use realistic
content: these answers drive local development and the end-to-end tests.
