# 0001. Rebuild from a clean base

Status: accepted · 2026-12-02

## Context
The previous app worked but had files of about 2,000 lines, two different ways of calling the AI, and
features we no longer want (code builder, debugger, paid sandbox). The project's goals are learning and a
portfolio whose code can be explained line by line.

## Decision
Rebuild V1 from an empty `main`, one small task at a time. The previous code is kept at the git tag
`legacy-v0`. The parts with real value, the agent prompts and their output schemas, are copied by hand
and reviewed one by one.

## Alternatives considered
- **Refactor the existing code:** faster at first, but learning would come from reading tangled code, and
  the history would not show how the system was built.

## Consequences
- Every file in `main` was written and reviewed on purpose; the commit history tells the story.
- Slower start; mitigated by reusing prompts and schemas from `legacy-v0`.
