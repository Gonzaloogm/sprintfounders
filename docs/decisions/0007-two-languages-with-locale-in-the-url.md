# 0007. English and Spanish, with the locale in the URL

Status: accepted · 2026-12-02

## Context
The app targets an international portfolio audience and Spanish-speaking users, and should be easy to
extend to more languages.

## Decision
`next-intl` with the locale in the URL (`/en`, `/es`), all interface text in `messages/*.json`, and agents
that answer in the interface language.

## Alternatives considered
- **Agents answer in the language of the idea:** less predictable, and the exported report could mix
  languages.

## Consequences
- Adding a language means adding one translation file and checking the prompts.
- Every user-facing string goes through translations, never hard-coded in components.
