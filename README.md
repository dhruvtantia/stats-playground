# Stats Playground

Interactive statistics tools. Plans: `PROJECT.md`, `DESIGN_PLAN.md`, `ARCHITECTURE_PLAN.md`.

## Setup
Node 26 through fnm: `brew install fnm`, then `fnm install` in this folder (reads `.nvmrc`).
Then `npm install`.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Local site at http://localhost:3000 |
| `npm run check` | Lint, type check and tests (run before every commit) |
| `npm run test` | Tests only; `npm run test -- rng` runs files matching "rng" |
| `npm run build` | Production build, as Vercel runs it |
