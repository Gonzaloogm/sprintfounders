# SprintFounders frontend

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4 and `next-intl`.
See the [root README](../README.md) for the project and [docs/architecture.md](../docs/architecture.md)
for how the pieces fit.

## Run it

Requirements: Node 26 (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /en or /es
```

## Checks

```bash
npm run lint       # ESLint
npm run typecheck  # generate route types, then tsc --noEmit
npm test           # Vitest
npm run build      # production build
```

## Layout

```
app/[locale]/      pages and the root layout, one copy per language (/en, /es)
i18n/routing.ts    supported locales and the default
i18n/request.ts    loads the right messages for each request
messages/*.json    translations; a test checks both files have the same keys
proxy.ts           redirects "/" to the visitor's language (Next 16's name for middleware)
global.d.ts        types for locales and message keys
```
