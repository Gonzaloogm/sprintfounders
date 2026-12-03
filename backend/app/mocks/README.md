# Mock AI answers

With `AI_MODE=mock`, `app.llm.generate_structured(prompt, Schema)` reads `<Schema>.json` from this
folder instead of calling Gemini. With `mock_variant="es"` it reads `<Schema>.es.json`, so each
language gets an answer written in that language. The file is validated against the schema exactly
like a real answer, so a mock that drifts from its schema fails loudly.

Each agent adds its files when it is built: `IdeaAnalysis.en.json` and `IdeaAnalysis.es.json` (T6).
They are real Gemini answers recorded with `python -m scripts.run_idea_analyst --locale en --save`,
and the tests read the same files. Keep them realistic: they drive local development and the
end-to-end tests.
