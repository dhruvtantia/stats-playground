# Stats Playground: architecture plan (v1)

Goal: launch two tools plus a minimal About page by the weekend, then add tools, papers and projects without restructuring.

> **Status, 14 Dec 2026.** This is the original architecture brief. Where it differs from what is built, `PROJECT.md` section 7 wins, in particular: no shadcn/ui, controls hand-built on native elements (D26, D39); no d3, scales, ticks and bins hand-written and tested in `lib/figures/` (D45); tests sit next to their code as `*.test.ts`, not in `lib/stats/tests/`; Papers (route and folder) is later, not v1 (D34); day targets dropped (D9); math is written by Sonnet against tests Opus writes from reference values, and reviewed by Opus (D24). Folders added since: `lib/controls/`, `lib/content/`, `lib/hooks/`, `lib/design/`, `lib/figures/`, `lib/site.ts`, `mdx-components.tsx`, `scripts/` (D10).

## Principles

1. Static first. No backend, no database, no accounts in v1. Every page is pre-rendered, so hosting is cheap and the site is fast.
2. Math lives apart from pixels. Statistical logic is pure TypeScript with tests. Charts and controls call it and never contain formulas.
3. One registry drives everything. Adding a tool means one folder plus one registry entry.
4. Content is data. Papers are MDX files, About and Projects are typed data files. No copy hardcoded in components.
5. Keep v1 small, and make the next step obvious.

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Static generation, file routing, easy Vercel deploys |
| Styling | Tailwind, tokens from DESIGN_PLAN.md as CSS variables | Fast, one source of truth for color and type |
| Components | shadcn/ui as a base, restyled; Phosphor icons | Accessible primitives, no Lucide |
| Charts | D3 for scales and math of layout only; React renders SVG; canvas for thousands of marks | Full control, textbook look |
| 3D (later) | Plotly, loaded with dynamic import, client only | Fast route to a 3D surface for gradient descent |
| Math typesetting | KaTeX | Fast, server-renderable |
| Prose content | MDX with frontmatter | Papers and tool explanations are text with live components |
| Randomness | Seeded generator in `lib/stats/rng.ts` | Reproducible runs, testable simulations, shareable seeds |
| Tests | Vitest for `lib/stats`; Playwright smoke test later | Math is checked against known values |
| Hosting | Vercel from GitHub; preview per branch | Free at launch. Note Hobby is non-commercial only |
| Analytics | One lightweight, privacy-friendly option, added after launch | Not needed to ship |

## Routes

```
/                      home: live figure + tool index
/lab                   all tools, grouped by category
/lab/[slug]            one tool page
/papers                list
/papers/[slug]         one paper write-up (MDX)
/projects              list of your projects
/about                 about you, courses, resume, links
/sitemap.xml, /robots.txt   generated
```

## Folder structure

```
stats-playground/
  PROJECT.md              plan, milestones, decisions log
  DESIGN_PLAN.md
  ARCHITECTURE_PLAN.md
  .claude/skills/         the design skills
  app/
    layout.tsx            fonts, tokens, nav, footer
    page.tsx
    lab/page.tsx
    lab/[slug]/page.tsx   looks the tool up in the registry
    papers/ projects/ about/
  tools/
    registry.ts           slug, title (a question), category, status, component, date
    confidence-intervals/
      index.tsx           the tool UI
      model.ts            reducer and state types
      explainer.mdx       prose, callouts, math, try-this prompts
    central-limit-theorem/ ...
  lib/
    stats/
      rng.ts              seeded random generator
      distributions.ts    normal, t, uniform, exponential, etc.
      intervals.ts        confidence interval math
      tests/              Vitest, checked against reference values
    hooks/usePlayback.ts  play, pause, step, speed (requestAnimationFrame loop)
  components/
    layout/ToolLayout.tsx, SiteNav.tsx, RuledList.tsx
    controls/Slider.tsx, Segmented.tsx, PlaybackBar.tsx
    figures/Axis.tsx, IntervalStack.tsx, Histogram.tsx
    content/Callout.tsx, MathBlock.tsx
  content/
    papers/*.mdx
    about.ts              typed data: bio, building, reading, courses, links
    projects.ts           typed data: name, summary, status, link
  public/
    resume.pdf
```

## How a tool is built

1. Add the entry to `tools/registry.ts`. The home index, Lab page, sitemap and page metadata all update from it.
2. Write the math in `lib/stats` first, with tests against known values.
3. Define the tool's state and reducer in `model.ts`: sample size, confidence level, seed, running totals.
4. Build the figure from small components. SVG for up to a few hundred marks, canvas beyond that.
5. Wrap in `ToolLayout`, write `explainer.mdx`, run the design and guidelines review.

Rules that stop things breaking:
- The simulation loop runs through `usePlayback` only. No component owns its own timer.
- Simulation state is plain data in a reducer, so reset and replay are trivial.
- Heavy loops (tens of thousands of draws per frame) stay on the main thread in v1. If a tool stutters, move that function into a Web Worker. Not before.
- Every tool works with the keyboard and with reduced motion (end state plus a Play button).

## Data and state

- No server state. Everything the visitor changes lives in the tool's reducer.
- Later: sync sliders and seed to URL parameters so a result can be shared as a link.
- Resume, images and data files live in `public/` or `content/`.

## Quality gates (before each deploy)

- `lib/stats` tests pass.
- Type check and lint pass.
- Design review (Impeccable critique and audit), then the Vercel guidelines review on the changed files.
- Checked at phone width and with the keyboard.
- Lighthouse run on the tool page for performance and accessibility.

## Milestones

| Milestone | Outcome | Target |
|---|---|---|
| M0 | Repo, scaffold, skills installed, tokens in place, empty page deployed to Vercel | Fri night |
| M1 | ToolLayout, registry, nav, `lib/stats` base (rng, distributions) with tests | Sat morning |
| M2 | Confidence interval tool complete | Sat afternoon |
| M3 | CLT tool complete | Sun morning |
| M4 | About page and Projects page with real placeholders, resume link | Sun midday |
| M5 | Polish, reviews, mobile check, deploy, share | Sun evening |
| Later | Hypothesis test tool, gradient descent, papers section, URL-shareable state, analytics, custom domain | After launch |

If time runs short, cut in this order: CLT tool, then Projects page. Never cut the tests or the mobile check.

## Decisions log (keep updating in PROJECT.md)

- Static site, no database in v1.
- Plotly only for 3D, lazy loaded.
- Phosphor icons, not Lucide.
- Vercel Hobby is free but non-commercial. Revisit hosting when books, ads or paid features arrive.
- Statistical formulas are written by hand and tested. Claude does not generate them unchecked.

## Open questions for later

- Domain name.
- Whether Papers and Projects ship in v1 or v1.1.
- Which analytics tool.
- Whether any tool needs saved state, which would be the first reason to add a backend.
