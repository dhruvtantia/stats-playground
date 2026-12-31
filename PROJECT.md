# Stats Playground: project plan

Status: built step by step by the `/auto` autopilot (D24, D25); progress is the checklist in section 2 and `docs/steps/STATUS.md`.
Read with `DESIGN_PLAN.md` (look and feel) and `ARCHITECTURE_PLAN.md` (stack and folders). Where this file disagrees with them, this file wins, and the change is logged in section 7.

---

## 0. Working agreement (build phase)

**Since 14 Dec 2026 the build runs under the `/auto` autopilot (D24, D25).** An independent reviewer agent replaces your per-step approval, failures are fixed by the loop (rule 4 is how its diagnosis works), open questions take their recommendation and are logged (rule 6), and in MATH steps Opus writes the tests and Sonnet the code (D24 replaces rule 5). Rules 1-8 below describe the manual loop, still available through `/go`, `/fix` and `/done`.

1. **One step at a time.** Before a step: I state the plan for it (files, approach, what I will not touch). You say "go" or change it.
2. **Stop after each step.** I tell you the exact check to run. You run it, commit, and tick the box here. I do not start the next step until you say so.
3. **Never rewrite files outside the current step.** If a step needs a change in an earlier file, I stop and show the exact edit I want. You approve it, or we split it into its own step.
4. **If something breaks:** diagnose first. I list the likely causes, ranked, with the one command or look that would confirm each. I change code only after you pick a cause (or tell me to try the likeliest).
5. **Math protocol (steps marked MATH).** (Replaced by D24 while the autopilot runs; the last bullet still applies.) You said you want to understand and write the math yourself. So:
   - I write the *test file* first, from the reference values in section 4, which were computed independently with scipy (not from any implementation).
   - You write the implementation. I explain failures, I do not fix them for you unless you ask.
   - I review your implementation for correctness and edge cases before you commit.
   - Golden values copied from our own output are labelled "regression guard", never "correctness".
6. **Statistics choices are never silent.** Anything in section 4 marked **CHOICE** is decided with you and logged in section 7.
7. **Opus plans, Sonnet builds.** Before a step is built, Opus writes its brief to `docs/steps/<ID>.md` (template: `docs/steps/TEMPLATE.md`): goal, preconditions, exact files (and files not to touch), commands, signatures and props, pitfalls, the "done when" checks with expected output, and a commit message. Briefs are written in batches just before they are needed (a brief written too early goes stale once real code and versions exist). Project commands pin the model, so you never switch by hand (see `CLAUDE.md`).
8. **Approval loop per step** (when run by hand; `/auto` runs the same loop unattended with an independent reviewer, D25):
   `/go` or `/go-opus` (starts the next step; the command finds it, you never type a step ID) → checks run and shown → you look → `/fix <feedback>` as often as needed → `/done` (ticks the box, commits, pushes, and names the next command). Rules: `docs/steps/WORKFLOW.md`; current state: `docs/steps/STATUS.md`. Typing the wrong one of `/go` and `/go-opus` is harmless: it refuses and names the right one. Lost: `/next`. Unattended: `/auto` (`.claude/skills/auto/SKILL.md`).

---

## 1. What I found when I read the repo

Things you should know before approving anything:

| # | Finding | Consequence |
|---|---|---|
| 1 | ~~`.claude/skills/` did not exist.~~ Resolved in A0: six skills installed from their GitHub repos (see `CLAUDE.md`). Minimalist UI and Anthropic's frontend-design, both named in DESIGN_PLAN.md, are not installed (D16). | Skills are ready for every frontend step. |
| 2 | Local Node is v25.8.2, an odd-numbered "Current" release. Vercel runs LTS versions. | A1 installs Node 26 (Active LTS since Oct 2026, Vercel's default) through fnm and pins it (D19). |
| 3 | Repo has one commit, an empty `README.md`, remote `origin` = github.com/dhruvtantia/stats-playground, branch `main`. | Good: A2 can connect Vercel straight to it. `create-next-app` may refuse a non-empty folder; A1 handles that. |
| 4 | Contrast check of your palette (computed, WCAG formula): Ink/Paper 16.0, Graphite/Paper 5.3, Captured/Surface 5.1, Captured/Paper 4.6, Control/Paper 5.0, **Missed/Paper 4.32 (fails 4.5)**, Missed/Surface 4.78. | Missed red is fine on white (figure panel) but not as small text on Paper. Fix in A3: a darker text-only red, or never set Missed text on Paper. |
| 5 | Captured teal vs Missed red have a contrast ratio of only 1.06 between each other (nearly identical lightness). | Color-blind users cannot tell them apart by color. Your plan already adds heavier stroke + cap mark for misses. A3/A8 make that a tested requirement, not a nicety. |
| 6 | Hairline `#DCE1E0` on Paper is 1.2:1. | Fine for decorative rules. Not fine for input borders or slider tracks (WCAG wants 3:1 for UI boundaries). Controls use Graphite for their outline. |
| 7 | ~~ARCHITECTURE sets weekend targets (Fri/Sat/Sun). Your brief says approve-each-step and learn the math.~~ | Resolved: D9 (order kept, days dropped) and D25 (autopilot). |
| 8 | ~~Your brief lists Papers as a page; the milestone order ends at About and Projects.~~ | Resolved: D34, no Papers until it exists. |
| 9 | ~~ARCHITECTURE says "shadcn/ui as a base". We need roughly three controls (slider, segmented, number field).~~ | Resolved: D26, hand-built controls. |
| 10 | ~~The design's controls strip is n, confidence, play +1 +1000 reset; your brief adds population size N, with/without replacement and interval type.~~ | Resolved: D26, collapsible Assumptions panel. |

---

## 2. Milestone checklist

Model key: **S** = Sonnet 5.5 executes, **O** = Opus 5.5 executes; Opus writes every brief. Reasoning is in section 5.
`MATH` = statistics code with reference-value tests: Opus writes the tests and reviews, Sonnet writes the code (D24). The letter after each step is who executes it. Step IDs D1 and D2 are steps; decisions in section 7 are also numbered D1, D2, so write "step D1" or "decision D1" where it matters.

### Phase A: scaffolding
- [x] **A0** Design skills, project commands, `CLAUDE.md`, batch 1 briefs (no site code). `O`
- [x] **A1** Repo and tooling: Node 26, Next.js 16, TypeScript, lint, Vitest, scripts, GitHub Actions check `S`
- [x] **A2** Empty Vercel deploy from GitHub `S`
- [x] **A2.5** Impeccable `shape` and `init`: write `PRODUCT.md` (no code) `O`
- [x] **A3** Design tokens, fonts, token specimen page, contrast test `S`
- [x] **A3.5** Impeccable `document`: write `DESIGN.md` from the tokens and DESIGN_PLAN.md (no code) `O`
- [x] **A4.1** `lib/stats/rng.ts`: seeded generator, uniform, normal draws. MATH `S`
- [x] **A4.2** `lib/stats/descriptive.ts`: mean, variance, sd. MATH `S`
- [x] **A4.3** `lib/stats/distributions.ts` part 1: normal pdf, cdf, quantile. MATH `S`
- [x] **A4.4** `lib/stats/distributions.ts` part 2: Student t cdf and quantile. MATH `S`
- [x] **A4.5** `lib/stats/sampling.ts`: with/without replacement, finite population, FPC. MATH `S`
- [x] **A4.6** `lib/stats/intervals.ts`: confidence interval for a mean (coverage simulation tests are in B1). MATH `S`
- [x] **A5** `ToolLayout`, `SiteNav`, footer (static, placeholder content) `S`
- [x] **A6** Registry, `/lab`, `/lab/[slug]`, `RuledList`, sitemap and robots `S`
- [x] **A7** Controls: `Slider`, `Segmented`, `NumberField`, `PlaybackBar`, `usePlayback` `S`
- [x] **A8** Figure components: `Axis`, `IntervalStack`, `Histogram` (with pure scale and bin functions tested) `S`
- [x] **A9** Content components: `Callout`, `MathBlock` (KaTeX), MDX pipeline `S`

### Phase B: confidence interval tool
- [x] **B1** Simulation core in `lib/stats` (draw one interval, run many) plus calibration tests. MATH `S`
- [x] **B2** `model.ts`: state, reducer, validation of N and n, with tests `O`
- [x] **B3** Tool UI: controls, interval figure, readouts (theory vs simulated) `S`
- [x] **B4** `explainer.mdx`: prose, common errors, math, try-this prompts `S` draft, you edit, `O` fact-check
- [x] **B5** Review pass (critique, audit, Vercel guidelines), phone and keyboard check, deploy `S`

### Phase C: CLT tool
- [x] **C1** Source distributions: uniform, exponential, Bernoulli, lognormal, with theory moments and tests. MATH `S`
- [x] **C2** Sampling-distribution simulation, exact enumeration tests, "how normal" measure (KS distance). MATH `S`
- [x] **C3** `model.ts` for the CLT tool, with tests `S`
- [x] **C4** Tool UI: source histogram, sample-mean histogram with normal overlay, readouts `S`
- [x] **C5** `explainer.mdx` with common errors `S` draft, `O` fact-check
- [x] **C6** Review pass, phone and keyboard check, deploy `S`

### Phase D: About and Projects
- [x] **D1** `content/about.ts` (typed, marked placeholders) and `/about` `S`
- [x] **D2** `content/projects.ts` and `/projects` `S`

### Phase E: launch
- [x] **E1** Home page: live autoplaying figure plus tool index `S`
- [x] **E3** Chart bar contrast and hover states (answers Q16, Q17) `S`

### Phase F: foundations for the new tools (D68-D72)
- [x] **F1** `lib/stats/distributions.ts` part 3: log-gamma, regularised incomplete gamma and beta and their inverses; pdf, cdf, quantile, mean, variance for gamma, chi-square, beta, F, Cauchy, exponential, lognormal, binomial, Poisson. MATH `S`
- [x] **F2** Shared figures: `CurveFigure` (one or more curves, shaded region, reshaping tween that respects reduced motion), `CanvasPoints` (thousands of marks on canvas under an SVG axis), `ContourPlot` (marching squares, pure function tested) `S`

### Phase G: distribution explorer and power
- [x] **G1** Distribution explorer `model.ts`: family, parameters and their valid ranges, interval probability and quantile readouts, moments ("undefined" for Cauchy), with tests. MATH `S`
- [x] **G2** Distribution explorer UI: family picker, parameter sliders, curve that reshapes, draggable shaded interval, readouts `S`
- [x] **G3** Distribution explorer `explainer.mdx` `S` draft, `O` fact-check
- [x] **G4** Power and sample size: `lib/stats/power.ts` (noncentral t, two-sample and one-sample t tests, power for n and n for power) and `model.ts`, with tests. MATH `S`
- [x] **G5** Power UI: null and alternative curves with alpha, beta and power shaded, power curve against n `S`
- [x] **G6** Power `explainer.mdx` `S` draft, `O` fact-check
- [x] **G7** Phase G review pass (critique, audit, guidelines), phone and keyboard check `S`

### Phase H: Monte Carlo and MCMC
- [x] **H1** Monte Carlo `model.ts`: estimate pi and the area under a chosen curve, running estimate, error and its 1/sqrt(n) band, with tests. MATH `S`
- [x] **H2** Monte Carlo UI: dart board on canvas, running estimate, error on log axes `S`
- [x] **H3** Monte Carlo `explainer.mdx` (ends with "the advanced version: MCMC") `S` draft, `O` fact-check
- [x] **H4** MCMC `lib/stats/mcmc.ts` and `model.ts`: random-walk Metropolis-Hastings on 2D targets (correlated normal, banana, two peaks), acceptance rate, trace, running means, with tests. MATH `S`
- [x] **H5** MCMC UI: chain trail over the target's contours, trace plots, proposal width control, acceptance readout `S`
- [x] **H6** MCMC `explainer.mdx` (framed as Monte Carlo when you cannot sample directly) `S` draft, `O` fact-check
- [x] **H7** Phase H review pass, phone and keyboard check `S`

### Phase I: gradient descent and bias-variance
- [x] **I1** Gradient descent `lib/stats/optimise.ts` and `model.ts`: loss surfaces (least-squares bowl, Rosenbrock, saddle), gradient descent, momentum, Adam, divergence detection, with tests. MATH `S`
- [x] **I2** Gradient descent UI: contour map with optimiser paths racing, learning-rate control, loss-against-step chart `S`
- [x] **I3** Gradient descent `explainer.mdx` `S` draft, `O` fact-check
- [x] **I4** Bias-variance `model.ts`: polynomial least squares (QR, not normal equations), train and test error by degree, repeated fits for bias squared and variance, with tests. MATH `S`
- [x] **I5** Bias-variance UI: fitted curves over the data, error-by-degree chart with the U-shaped test curve, many-fits overlay `S`
- [x] **I6** Bias-variance `explainer.mdx` (overfitting, with the backtest example) `S` draft, `O` fact-check
- [x] **I7** Phase I review pass, phone and keyboard check `S`

### Launch (last; D71)
- [x] **E2** Metadata, sitemap check, Lighthouse, phone check, final deploy `S`
- [x] **E2b** Placeholder portrait on About (`public/portrait.svg`, `about.portrait`), swapped for a photo by one file and one line `S`
- [x] **E2c** Launch gate answers U1-U5 recorded (D97), Lighthouse 13.8.0 and a curl smoke on the live URL; ends waiting for U6, the real-phone look, after which E2 is ticked (`E2: launch gate passed`) `S`

### Phase J: launch hardening
- [x] **J1** Unknown `/lab/<slug>` answers HTTP 404 in a production build (`ensureStatic = 'navigation'`, D99) `S`
- [x] **J2** Launch audit of every page in a real browser: 375px and desktop, keyboard, console, motion, default readouts (D100) `S`
- [x] **J3** `scripts/smoke.sh` and `npm run smoke`: routes, titles, descriptions, og:image, robots, resume, portrait and 404s on a deployed site (D101) `S`
- [x] **E2d** The maker's photo on About (`public/portrait.jpg` from the user's graduation photo, no metadata; `portrait.svg` kept for the smoke script) and a "Page not found" title for an unknown `/lab/<slug>` (J2-02) (D102, D103) `S`

### Phase L: home page redesign (D104-D108; branch `phase-l`)
- [x] **L1** `lib/home/galton.ts`: seeded Galton board for the hero (14 peg rows, balls that bounce in arcs and stack in walled columns, fill-hold-drain cycles, tilt), tested against exact binomial values (section 4.10). MATH `S`
- [x] **L2** Home page: hero with the Galton board canvas (pause button, off-screen and hidden-tab pause, reduced-motion still, pointer and touch tilt), tool directory (registry `name` and `blurb`); the confidence interval figure leaves the home page `S`
- [x] **L3** Nav and footer: main nav is Lab only; footer "Created by Dhruv Tantia" (link to the personal site from `MAKER.url`, `[PLACEHOLDER]` until Q18); Projects and About stay in the footer until phase M `S`
- [x] **L4** Phase L review pass (critique, audit, guidelines), 375px and desktop, keyboard, motion; loop stops for the merge decision (D46) `S`

### Phase M: personal site split (D109; needs the user's go before M1; redesign D112, D113)
- [x] **M1** New repo for the personal site, created only on the user's word (Q19): About and Projects copied out of this repo, built and checked locally `S`
- [x] **M2** Personal site on a new Vercel project, created only on the user's word; production URL recorded (Q18) `S`
- [x] **M2b** Personal site redesign (D112): dark navy palette with cyan accents and checked contrast, sticky left column with a section nav that follows the scroll (a sticky bar on phones), left-aligned About, distinctive buttons, GitHub, LinkedIn and email in a new tab, the resume downloads, Courses slots for specific courses (placeholders, hidden until filled); built and checked locally, pushed to `main` (production) at approval `S`
- [x] **M2c** Personal site review pass (critique, audit, guidelines) and the live check on the production URL, at 375 px and desktop, keyboard and reduced motion `S`
- [x] **M2d** Personal site light card layout (D113, replaces the dark look of D112): white cards on light gray, round photo, icon links, slim section menu, Berkshire and Amazon letters plus empty reading slots; built and checked locally, pushed to production at `/done` `S`
- [x] **M3** This site: footer links to the personal site; `/about` and `/projects` removed and permanently redirected there; sitemap, smoke script, tests and PRODUCT.md updated `S`

### Phase N: personal site courses and sky, guard tests (D114; branch `phase-n` in both repos)
- [x] **N1** Personal site: 16 courses by area, link-preview image, test that `resume.pdf` and Projects stay; here: test that no tool imports another; both on `phase-n`, nothing live `S`
- [x] **N2** Personal site: sunset-to-night backdrop that spreads from the top left behind a round edge as the reader scrolls, headings inside the cards, still with reduced motion; Vercel preview, nothing live `S`
- [x] **N3** Publish to the live personal site only after the user has seen the preview and said yes; live checks `S`

### Phase P: personal site in Google search (D115; branch `phase-p` in both repos)
- [x] **P1** Personal site: sitemap, robots, canonical link, structured data about the maker, resume PDF kept out of results, slot for the Google code; on `phase-p`, nothing live `S`
- [x] **P2** Add the user's Search Console code, publish only on the user's yes, live checks; the user verifies ownership and submits the sitemap `S`

### Phase R: personal site sky, smoother edge and a moon (D116; branch `phase-r` in both repos)
- [x] **R1** Personal site: the night's edge keeps up with the scroll (one canvas, no repainting of the window), a cratered moon at the top left from about 70% of the scroll; on `phase-r`, nothing live `S`
- [x] **R2** Publish only on the user's yes, live checks `S`

### Phase S: dark foundation (D118, D119; branch `phase-s`)
- [x] **S1** Dark palette everywhere: tokens, contrast tests, icon, hover fills, colour words in the copy `S`
- [x] **S2** Tool page layout: controls beside the figure from 1024 px, figure on the first screen, wider page, shared `Readouts` component `S`
- [x] **S3** Confidence interval page as the finished sample: headline numbers, finite-population controls only when they apply `S`
- [x] **S4** Phase S review and the user's look at the dark site; stops for approval and the merge decision; then `DESIGN.md` updated `S`

### Phase T: confidence intervals from your own data (D120; branch `phase-t`)
- [x] **T1** `lib/stats/one-sample.ts` and `lib/data/parse-numbers.ts`: parsing, summary, interval, confidence curve, t test, shape warnings, against section 4.2.7. MATH `S`
- [ ] **T2** Tool state: the "Your data" mode beside "Repeated samples", examples, validation messages `S`
- [ ] **T3** `SampleFigure`: values, mean and interval, confidence curve with a draggable level, all on one axis `S`
- [ ] **T4** Mode switch and data entry on the page; result, worked steps and reading; "repeat this study" hands the data's mean and SD to the simulation; newest sample shown in the simulation `S`
- [ ] **T5** Explainer for the data mode: the reading, the misreadings, when not to trust it `S`
- [ ] **T6** Phase T review, then the user's look and the merge decision `S`

### Phase U: home page tool cards (D121; branch `phase-u`)
- [ ] **U1** Eight small tool graphics: one per tool, still by default, moving with transform and opacity only `S`
- [ ] **U2** Home page card grid, smaller hero; the Lab page uses the same cards by category `S`
- [ ] **U3** Phase U review (smoothness measured, keyboard, touch, reduced motion), then the user's look and the merge decision `S`

### Phase V: every other tool, one at a time (D122; branch `phase-v`)
- [ ] **V1** Central limit theorem `S`
- [ ] **V2** Distribution explorer: page and figure `S`
- [ ] **V3** Five more distributions: uniform, geometric, negative binomial, hypergeometric, Weibull. MATH `S`
- [ ] **V4** Distribution explorer: cumulative curve, two distributions side by side, random draws, "when it is used" notes, how families relate `S`
- [ ] **V5** Power and sample size `S`
- [ ] **V6** Monte Carlo `S`
- [ ] **V7** Markov chain Monte Carlo `S`
- [ ] **V8** Gradient descent `S`
- [ ] **V9** Bias and variance `S`
- [ ] **V10** Phase V review, then the user's look and the merge decision `S`

### Phase W: new tools (not scheduled; the user confirms the order first, Q21)
Recommended order: 1. hypothesis tests and p values; 2. correlation and linear regression; 3. Bayes' theorem and updating; 4. bootstrap; 5. comparing groups (two samples, ANOVA). Each becomes a math, state, UI, explainer and review set, as in phases G to I.

### Later (not scheduled)
Confidence intervals for a proportion (Wilson; reference values in 4.2.7), papers section (MDX), 3D views (D69), URL-shareable state, analytics, custom domain (step K1, when the user has bought it; D97).

---

## 3. Step details

Format: **Builds** (what) / **Files** (exactly which, nothing else is touched) / **Done when** (check you run).

### A0. Design skills and working agreement
- **Builds:** `.claude/skills/` with `impeccable`, `web-design-guidelines`, `ui-ux-pro-max`, `design-system`, `ui-styling`, `brand` (copied unchanged from their GitHub repos, cloned 12 Dec 2026). `CLAUDE.md`: read order, how a step runs, hard rules, and which skill is used at which step.
- **Files:** `.claude/skills/*`, `CLAUDE.md`.
- **Done when:** see `docs/steps/A0.md`: 11 skills (6 design, 5 commands; `/auto` and the `step-reviewer` agent were added after A0), the batch 1 briefs exist, and a new Claude Code session **opened in the `stats-playground` folder** shows `/go`, `/go-opus`, `/fix`, `/done` and `/next` in the `/` menu (project skills load only when the session starts in this folder).

### A1. Repo and tooling
- **Builds:** Node LTS installed through a version manager (needs your OK, Q12). Next.js (App Router) + TypeScript strict + Tailwind + ESLint. Vitest. `.nvmrc` and `engines` pinned to the LTS Vercel supports (checked against Vercel's docs when the brief is written). Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, and `check` (runs lint, typecheck, test). `.gitignore` sane. README with the commands. A GitHub Actions workflow that runs `npm run check` on every push and pull request (Vercel's build does not run the tests).
- **Files:** `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.*`, `eslint.config.*`, `vitest.config.mts` (Tailwind runs through `@tailwindcss/turbopack`, so there is no `postcss.config.*`), `.nvmrc`, `.gitignore`, `README.md`, `app/layout.tsx`, `app/page.tsx` (default), `app/globals.css` (default), `.github/workflows/check.yml`, one trivial test `lib/stats/smoke.test.ts` (deleted in A4.1).
- **Likely snag:** `create-next-app` refuses a folder containing our `.md` files. Fix: scaffold in a scratch folder and copy in, after I list what will be copied.
- **Done when:** `node -v` matches `.nvmrc`, then `npm install && npm run check` exits 0, and `npm run dev` shows the default page at http://localhost:3000. After your push, the GitHub Actions run on the commit is green.

### A2. Empty Vercel deploy
- **Builds:** Vercel project linked to the GitHub repo, production branch `main`, Node version matching `.nvmrc`. Page content is still the default or "Coming soon".
- **Files:** none in the repo (this is Vercel settings). I can drive Vercel via its connector or give you the click path, your choice (Q2).
- **Done when:** the `*.vercel.app` URL loads. Pushing a branch produces a preview URL. Both URLs recorded in section 7.
- **Note:** Vercel Hobby is non-commercial. Fine for a learning site, revisit before ads or paid features.

### A2.5. Product brief (Impeccable `shape`, `init`)
- **Builds:** Impeccable's `shape` run against DESIGN_PLAN.md, then `init` to write `PRODUCT.md` (who it is for, the job, surface modes, constraints). This is step 1 of DESIGN_PLAN's own build order and was missing here. Impeccable's `init` never writes `DESIGN.md`; that comes from `document` in A3.5, once tokens exist in code. Where Impeccable proposes something that contradicts DESIGN_PLAN.md, DESIGN_PLAN.md wins and the difference is listed for you.
- **Files:** `PRODUCT.md`, plus any `.impeccable/` file Impeccable writes (listed in the report).
- **Done when:** see `docs/steps/A2.5.md`. You answer up to three rounds of questions and approve `PRODUCT.md`.
- **Needs from you:** Q13.

### A3.5. Design record (Impeccable `document`)
- **Builds:** `DESIGN.md`, recorded from `app/globals.css`, the layout and the specimen page, with the rules from DESIGN_PLAN.md that code cannot show (motion, the one memorable element, copy rules). Every later `critique`, `audit` and `polish` reads it.
- **Files:** `DESIGN.md`.
- **Done when:** see `docs/steps/A3.5.md`. Every value in it matches the code; you approve it.

### A3. Design tokens, fonts, specimen
- **Builds:** all tokens from DESIGN_PLAN.md as CSS variables, mapped into Tailwind's theme. Newsreader and IBM Plex Sans via `next/font` (tabular numerals on). Type scale 14/16/18/24/36/56. A temporary `/dev/tokens` page showing every swatch, the type scale, and a number readout that does not jitter. Fix for finding #4 (text-safe red). Control outlines use Graphite (finding #6).
- **Files:** `app/globals.css`, `app/layout.tsx`, `tailwind` theme file if used, `lib/design/contrast.ts` and `lib/design/contrast.test.ts`, `app/dev/tokens/page.tsx`.
- **Done when:** `npm run test` includes a contrast test that fails if any text pair drops below 4.5:1 (UI boundary pairs 3:1). Browser: `/dev/tokens` shows both fonts rendering, swatches labelled with their contrast, and no layout shift on reload.
- **Reference values for the test:** Ink on Paper 16.01, Graphite on Paper 5.31, Control on Paper 5.00, Captured on Surface 5.06, Missed on Surface 4.78. Missed on Paper 4.32 must be rejected as text.

### A4. `lib/stats` math core
All six sub-steps follow D24 (Opus tests in the brief, Sonnet code, Opus review). The math and the numbers are in section 4.1. Every sub-step ends with `npm run test -- <file>` green plus `npm run check` green.

- **A4.1 `rng.ts`.** Seeded generator (a small, well-known one such as mulberry32 or sfc32; choose together). `createRng(seed)` returns `next()` in [0,1). Also `normal(rng)` draws. Tests: same seed gives same sequence; different seeds differ; uniform moments and bin counts (section 4.1.1).
  Done when: `npm run test -- rng` passes.
- **A4.2 `descriptive.ts`.** `mean`, `variance(xs, ddof)`, `sd`. Tests: the 8-number dataset in section 4.1.2. Edge cases: empty array and n=1 for sample variance must throw a clear error (not return NaN silently).
  Done when: `npm run test -- descriptive` passes.
- **A4.3 `distributions.ts` normal.** `normalPdf`, `normalCdf`, `normalQuantile`. Method is a learning choice (CHOICE, section 4.1.3). Tests: table in 4.1.3, plus the round trip `cdf(quantile(p)) = p`.
  Done when: `npm run test -- distributions` passes, tolerance 1e-9.
- **A4.4 `distributions.ts` t.** `tCdf(x, df)`, `tQuantile(p, df)`. Needs the regularized incomplete beta function. This is the hardest numerical piece in v1. Tests: the t-critical table in 4.1.3, symmetry, `tQuantile` to `normalQuantile` as df grows.
  Done when: tests pass at tolerance 1e-8.
- **A4.5 `sampling.ts`.** `sampleWithReplacement(n, popSize | values, rng)`, `sampleWithoutReplacement(...)` costing O(n) per sample (not O(N): no copying the whole population per draw), `fpc` helpers. `makePopulation(dist, N, seed)` builds a fixed finite population. Tests: exact enumeration in 4.1.5, no repeated indices, `n > N` rejected without replacement.
  Done when: `npm run test -- sampling` passes.
- **A4.6 `intervals.ts`.** `meanInterval({ xbar, n, method, level, sigma | s, N?, replace })` returning `{ lo, hi, halfWidth, se, crit }`. Tests: worked examples in 4.2.3. The seeded coverage tests (4.2.4) live in B1, not here, to keep this step pure formulas.
  Done when: `npm run test -- intervals` passes and `npm run check` is green.

### A5. ToolLayout, SiteNav, footer
- **Builds:** `ToolLayout` with named slots: title (a question), one-line promise, controls strip, figure, readouts, prose, callouts, math, try-this. Prose at 62ch, figure wider. `SiteNav` (name, then links to pages that exist: Lab now, Projects and About when steps D2 and D1 ship; D34, D44) and footer. Phone behaviour for the two-row controls strip decided here (collapsible "Assumptions" panel is my recommendation). Static placeholder content only.
- **Files:** `components/layout/ToolLayout.tsx`, `AssumptionsPanel.tsx`, `SiteNav.tsx`, `Footer.tsx`, `app/layout.tsx` (nav wired in), `app/dev/layout-preview/page.tsx`.
- **Done when:** `/dev/layout-preview` in the browser at 1280px and 375px shows every slot, no horizontal scroll at 375px, Tab key reaches every nav link with a visible focus ring.

### A6. Registry, Lab, tool route
- **Builds:** `tools/registry.ts` (slug, title as a question, category, status, component, date). `/lab` grouped by category as a ruled list. `/lab/[slug]` looks up the registry, 404s on unknown slugs, statically generated. `RuledList` row component (reused later by About and Projects). `sitemap.xml` and `robots.txt` generated from the registry. One placeholder tool entry.
- **Files:** `lib/site.ts`, `tools/registry.ts`, `tools/placeholder/index.tsx`, `app/lab/page.tsx`, `app/lab/[slug]/page.tsx`, `components/layout/RuledList.tsx`, `app/sitemap.ts`, `app/robots.ts`, `lib/registry.test.ts` (slugs unique, kebab-case, every entry has a title and date).
- **Done when:** `npm run test -- registry` passes. `npm run build` lists `/lab/placeholder` as static. Browser: `/lab` shows the row, the row opens the page, `/lab/nope` shows the not-found page (status 404 in dev, 200 in production: D37), `/sitemap.xml` contains `/lab/placeholder`.

### A7. Controls and playback
- **Builds:** `Slider` (labelled, 44px target, readout in tabular numerals), `Segmented` (radio-group semantics), `NumberField` (typed integer entry with min, max, step, inline error; needed because N and n must be typeable, not only draggable), `PlaybackBar` (Play/Pause, +1, +1000, Reset), `usePlayback` (single requestAnimationFrame loop, speed, reduced-motion aware). Pure playback reducer is tested.
- **Files:** `components/controls/*.tsx`, `lib/controls/parseInteger.ts` and its test, `lib/hooks/usePlayback.ts`, `lib/hooks/usePrefersReducedMotion.ts`, `lib/hooks/playbackReducer.ts`, `lib/hooks/playbackReducer.test.ts`, `app/dev/controls/page.tsx`, `app/dev/controls/ControlsDemo.tsx`.
- **Done when:** `npm run test -- playbackReducer` passes. `/dev/controls`: each control works by mouse, thumb (375px), and keyboard (arrow keys on slider and segmented, typing in NumberField, invalid entry shows an error and does not break state). With the OS "reduce motion" setting on, Play jumps to the end state.

### A8. Figure components
- **Builds:** `Axis` (ticks from a scale; "nice" tick values), `IntervalStack` (one horizontal interval per row, true-mean line in Ink, captured vs missed differ by color AND stroke weight AND end-cap mark), `Histogram` (bars from precomputed bins, optional overlaid density curve). Pure helpers `scaleLinear`, `niceTicks`, `binCounts` are tested. SVG now; canvas path stays a documented later option.
- **Files:** `components/figures/Axis.tsx`, `IntervalStack.tsx`, `Histogram.tsx`, `lib/figures/scale.ts`, `lib/figures/bins.ts` plus their tests, `app/dev/figures/page.tsx`.
- **Reference values for tests:** `binCounts([1,2,2,3,3,3,4,4,4,4], edges [0.5,1.5,2.5,3.5,4.5])` returns `[1,2,3,4]`. Counts always sum to the input length. Value on a bin edge goes to exactly one bin (rule documented in the test). `niceTicks(0, 97, 5)` returns `[0,20,40,60,80,100]`, covering the domain.
- **Done when:** tests pass. `/dev/figures` renders fixed data: the missed intervals are distinguishable in a greyscale screenshot (browser devtools: emulate vision deficiency "achromatopsia").

### A9. Content components and MDX
- **Builds:** `Callout` (variants "common misreading" pale red, "correct reading" pale green, with icon + text label so color is never the only signal), `MathBlock` (KaTeX, server-rendered), MDX configured so a tool folder's `explainer.mdx` imports as a component.
- **Files:** `components/content/Callout.tsx`, `MathBlock.tsx`, `next.config.*` (MDX), `mdx-components.tsx`, `app/dev/content/page.tsx`, `tools/placeholder/explainer.mdx`.
- **Done when:** `/dev/content` shows both callouts, an inline and a display equation (`\bar{x} \pm z_{1-\alpha/2}\,\sigma/\sqrt{n}`), and view-source shows the math already rendered as HTML (server-rendered). `npm run build` passes.

### B1. CI simulation core (MATH)
- **Builds:** in `lib/stats/simulate-ci.ts`: `drawInterval(source, n, level, method, replace, rng)` returns `{ lo, hi, xbar, captured }`, and `runIntervals(m, ...)` returns the running tallies. Source is either a distribution (N = infinite) or a stored finite population (truth = that population's actual mean). Tests are the seeded calibration tests in 4.2.4.
- **Files:** `lib/stats/simulate-ci.ts`, `lib/stats/simulate-ci.test.ts`.
- **Done when:** `npm run test -- simulate-ci` passes. Test thresholds are fixed in this document before the implementation exists (section 4.2.4). If a test fails, we diagnose; we do not widen a threshold to make it pass.

### B2. CI tool state and reducer
- **Builds:** `tools/confidence-intervals/model.ts`: state `{ popMode, N, n, level, method, replace, seed, intervals[], tallies }`, actions (set field, add k, reset, reseed), validation (4.2.2). Changing any assumption resets the run (stale intervals from other settings must never stay on screen). Keeps only the last 100 intervals for drawing but counts all.
- **Files:** `tools/confidence-intervals/model.ts`, `model.test.ts`.
- **Done when:** `npm run test -- confidence-intervals` passes, including: n greater than N without replacement is rejected with a message; changing n clears intervals and tallies; same seed and same actions reproduce identical state.

### B3. CI tool UI
- **Builds:** `tools/confidence-intervals/index.tsx` inside `ToolLayout`. Controls: N (with "very large / infinite" toggle), n, confidence level, interval type, with/without replacement, seed, playback. Figure: `IntervalStack` of the last 100. Readouts under the axes: captured, missed, observed %, promised %, the ± band from simulation error (4.2.5), mean interval width vs theory. Registry entry flips from placeholder to this tool.
- **Files:** `tools/confidence-intervals/index.tsx`, `tools/registry.ts` (one entry changed).
- **Done when:** browser: press "Add 1,000 samples" with defaults (n=30, 95%, t interval, N infinite): observed % lands within 93 to 97 (three standard errors at 1,000 intervals) and the readout says whether that is inside the expected band. Switch to "z with s" and n=5: observed lands near 87.8%. Set N=50, n=40, without replacement, FPC off: observed is near or above 99%, and the readout points out why (4.2.4). Works at 375px. No layout shift while numbers update.

### B4. CI explainer
- **Builds:** `explainer.mdx`: "What you are seeing", the common-errors section (4.2.6, each as a misreading/correct reading pair), the math (4.2.1), three try-this prompts that change one control each.
- **Files:** `tools/confidence-intervals/explainer.mdx`.
- **Done when:** you have read every claim and edited the wording. I list each factual statement with its source row in this document so you can check it. Copy follows DESIGN_PLAN principle 4 (plain, specific, no marketing words).

### B5. CI review and deploy
- **Builds:** nothing new. Impeccable `critique` then `audit`, then the Vercel guidelines review, on the changed files only. Fixes limited to findings you accept.
- **Done when:** `npm run check` and `npm run build` green. Lighthouse (Chrome devtools) on `/lab/confidence-intervals`: accessibility 95+ and performance 90+ on mobile profile. Keyboard-only run-through completes. Preview URL reviewed, then merge to `main`.

### C1. Source distributions (MATH)
- **Builds:** `lib/stats/sources.ts`: sampler plus theoretical mean, variance, skewness, excess kurtosis for uniform(0,1), exponential(1), Bernoulli(p), lognormal(0,1). Tests in 4.3.2.
- **Done when:** `npm run test -- sources` passes.

### C2. Sampling-distribution simulation (MATH)
- **Builds:** `lib/stats/clt.ts`: `sampleMeans(source, n, k, rng, { N, replace })`, `ksDistanceToNormal(xs, mu, sd)`, `skewness`, `excessKurtosis`. Tests: exact enumeration (4.3.3), exact gamma comparison for exponential (4.3.4).
- **Done when:** `npm run test -- clt` passes.

### C3. CLT state and reducer
- **Builds:** `tools/central-limit-theorem/model.ts` with tests, same pattern as B2. Source choice, n, number of samples, N and replace options, seed.
- **Done when:** `npm run test -- central-limit` passes; changing source or n clears the run.

### C4. CLT tool UI
- **Builds:** `index.tsx`: top panel is the source distribution (population histogram or exact density), bottom is the histogram of sample means with the N(μ, σ²/n) curve overlaid. Readouts: simulated vs theoretical mean, SD of the means vs σ/√n (with FPC when applicable), skewness vs γ/√n, KS distance. Registry entry added.
- **Done when:** browser: exponential, n=1: the sample-mean histogram matches the skewed source. n=30, 2,000 means: skewness readout near 0.365 and SD near 0.183. Set N=10, n=4, without replacement: SD of means near 1.173 (4.3.3), not 1.436. Works at 375px.

### C5. CLT explainer
- **Done when:** like B4, with the common errors in 4.3.5.

### C6. CLT review and deploy
- **Done when:** same gate as B5 for `/lab/central-limit-theorem`.

### D1. About
- **Builds:** `content/about.ts` typed (`intro`, `building[]`, `reading[]`, `studied[]`, `links`), `/about` page using `RuledList`. Every placeholder is visibly marked `[PLACEHOLDER]`. No invented claims.
- **Files:** `content/about.ts`, `app/about/page.tsx`, `public/resume.pdf` (only when you provide it).
- **Done when:** `/about` renders in 62ch reading mode at 375px and 1280px. A test (or `grep`) fails the build if the literal `[PLACEHOLDER]` remains in a page flagged as launch-ready (a gate for E2, not a gate now).

### D2. Projects
- **Builds:** `content/projects.ts` (name, summary, status: live | building | planned, link?), `/projects`. First rows from DESIGN_PLAN.md: p-insight, sports analytics engine, strategy backtesting engine (status: building). Summaries marked placeholder until you write them.
- **Done when:** `/projects` renders three ruled rows with statuses. A row with no link has no dead anchor.

### E1. Home
- **Builds:** live autoplaying interval figure (reusing B-phase components and `usePlayback`; static end state under reduced motion), headline, one-line promise, "Open the lab" button, ruled tool index from the registry, one line about who made it.
- **Done when:** home loads at 375px with no horizontal scroll; the figure animates on load; with reduced motion on it shows the end state plus a Play button.

### E2. Launch checks
- **Builds:** per-page metadata (title, description), favicon and app icon, a simple social share image (Open Graph) for home and each tool, sitemap includes all routes, `/dev` pages removed or blocked, no `[PLACEHOLDER]` left on launch pages, 404 page.
- **Done when:** `npm run check`, `npm run build` green; Lighthouse accessibility 95+ on home, a tool page, About; every page reviewed at 375px; production URL live. The brief splits these into builder checks (B) and user checks (U1-U6) that block on the user (D65).

### E3. Bar contrast and hover states
- **Builds:** a solid Bar token for histogram bars that meets 3:1 on the figure panel (D66); a quiet colour-only hover on buttons, segmented options, the number field and the Assumptions toggle (D67).
- **Done when:** `npm run check` and `npm run build` green; computed styles in the browser show the new bar fill and each hover colour; no hover changes size or position.

### F-I. New tools (D68)
- **Builds:** six tools on the pattern of phases B and C: maths core with reference-value tests, `model.ts` with tests, UI, explainer, phase review. Every tool page has the same shape (question title, controls, figure, readouts, explainer) and a registry entry, sitemap row and share image like the existing two.
- **Done when (every tool):** `npm run check` and `npm run build` green; the section 4 reference values for that tool pass (D24, D72); the browser shows the figure updating live while a control is dragged, and the reduced-motion end state; no horizontal scroll at 375px; console clean.

### L1-L4. Home page redesign (D104-D108)
- **Builds:** a hero that introduces the site as an interactive playground for statistics and probability, over and beside a Galton board on a canvas (balls drop from a funnel, bounce in short arcs off 14 rows of pegs and stack in walled columns into Binomial(14, p), under an Ink line for the expected pile; the full pile is held, drains through the floor and the next one starts; moving the pointer or dragging a finger across the hero tilts p from 0.3 to 0.7 for the balls released after it, and a readout shows the tilt); a directory of all eight tools (name and one line each, two columns of ruled rows from 768px, one column on phones); a main nav with Lab only and a footer reading "Created by Dhruv Tantia". The confidence interval figure no longer runs on the home page. `/lab` stays the topic-grouped index.
- **Hero rules (the user's, 18 Dec 2026):** flat per DESIGN.md (no glow, shadow or gradient); a visible pause button; paused when off screen or in a hidden tab; a still, settled pile under reduced motion; seeded generator; no new dependency; the text never blocks clicks or scrolling; works on touch.
- **Done when:** `npm run check` and `npm run build` green; section 4.10 values pass; at 375 x 667 the headline, the "Open the lab" button and at least 120px of the board are above the fold, with no horizontal scroll; the board animates, tilts with the pointer, pauses with the button, off screen and in a hidden tab; reduced motion shows the settled pile and a Play button; links in the hero text work and the page scrolls with a finger on the board.

### M1-M3. Personal site split (D109)
- **Builds:** a separate personal site (new repo, new Vercel project, both created only on the user's word) carrying About (with the portrait and resume) and Projects, linking back to Stats Playground as a project; then this site drops `/about` and `/projects` with permanent redirects to the personal site, and the footer name links there.
- **Order rule:** nothing is removed from this site until the personal site answers 200 on its production URL with the same content (M2), and the user has said so.
- **Done when:** the briefs' checks (`docs/steps/M1.md`, `M2.md`, `M3.md`; batch 14, written 19 Dec 2026, D111). M1 and M2 change nothing here but the branch; M3 is the only step that removes anything, and it asks the user first.
- **M2b-M2c, redesign (D112, the user's feedback of 20 Dec 2026, batch 15):** the personal site only; this site keeps its own tokens. M2b replaces 24 files and deletes `components/SiteHeader.tsx` in `~/Documents/personal-site` from `docs/steps/M2b-files/` (25 files with a `.txt` ending, `SHA256SUMS`); `/done` commits there and pushes `main`, which Vercel deploys. M2c reviews the result and checks production. M3 then runs unchanged (its URL, `#projects` anchor and resume file all stay).
- **M2d, light layout (D113, the user's feedback of 21 Dec 2026, batch 16):** the personal site only. Replaces 18 files, adds `components/ProfileCard.tsx` and deletes `Sidebar.tsx` and `LinkButtons.tsx` in `~/Documents/personal-site` from `docs/steps/M2d-files/`; `/done` commits and pushes there and checks production. M3 follows.

### N1-N3. Personal site courses and sky, guard tests (D114)
- **Builds:** N1 copies 9 files to the personal site and `tools/isolation.test.ts` to this repo; N2 copies 11 files to the personal site (`components/Sky.tsx`, `lib/sky.ts` and the pages around them); N3 publishes.
- **Order rule:** the personal site's `main` (its live site) does not move before the user's yes in N3.
- **Done when:** the briefs' checks (`docs/steps/N1.md`, `N2.md`, `N3.md`; batch 17, written 22 Dec 2026).

### P1-P2. Personal site in Google search (D115)
- **Builds:** P1 copies 8 files from `docs/steps/P1-files/` to the personal site (`app/robots.ts`, `app/sitemap.ts`, `lib/site.ts`, `lib/person.ts`, a test, and edits to the page, config and README); P2 adds the code Google gives the user and publishes. No code changes here.
- **Order rule:** the personal site's `main` (its live site) does not move before the user's yes in P2.
- **Done when:** the briefs' checks (`docs/steps/P1.md`, `P2.md`; batch 18, written 24 Dec 2026).

### R1-R2. Personal site sky: smoother edge and a moon (D116)
- **Builds:** R1 copies 6 files from `docs/steps/R1-files/` to the personal site (`components/Sky.tsx`, `lib/sky-art.ts` and the files around them); R2 publishes, and after the user's feedback also replaces how the sky moves (D117). No code changes here.
- **Order rule:** the personal site's `main` (its live site) does not move before the user's yes in R2.
- **Done when:** the briefs' checks (`docs/steps/R1.md`, `R2.md`; batch 19, written 26 Dec 2026).

### S1-S4. Dark foundation (D118, D119)
- **Builds:** S1 the palette, S2 the layout, S3 the sample page, S4 the review and the user's look. All four were prototyped on a clone at briefing; S1 to S3 apply a patch each from `docs/steps/S*-files/`.
- **Files:** as each brief lists. No statistics code changes.
- **Done when:** `npm run check` passes; no page scrolls sideways at 375, 768, 1024 or 1440 px; on a 1440 x 900 window every tool's figure starts above 260 px; the user has looked and said yes (S4).

### T1-T6. Confidence intervals from your own data (D120)
- **Two modes, one page.** "Repeated samples" is today's simulation and stays the default. "Your data" takes a sample and shows its interval.
- **Input.** Paste values, or type a mean, SD and n. Values are separated by spaces, commas, semicolons, tabs or new lines, so `1,234` is two values; the page always says how many values it read. An entry that is not a number is named in an error, never dropped. 2 to 2,000 values. Examples are marked as made up.
- **Figure, one shared axis, top to bottom.** (1) Every value as a dot. (2) The mean and the interval. The dots spread wider than the interval, which shows the interval is about the mean. (3) The confidence curve: level (0 to 99%) against the interval's two ends, a funnel that starts at the mean; a horizontal line at the chosen level can be dragged or moved with the arrow keys, and where it meets the funnel are the interval's ends. With typed summary numbers there are no dots, and the figure says so.
- **What it must not show.** The true mean is unknown here: no true-mean line, and never the captured or missed colours. The curve is not a probability distribution for the mean, and the copy says so.
- **Numbers.** Headline: the interval and the mean. Then n, s, SE, degrees of freedom, critical t, margin of error. Optional reference value: t, two-sided p, and whether the value is inside the interval at the chosen level. Worked steps with the visitor's own numbers.
- **Reading, shown with the result.** "The method that made this interval captures the true mean in 95% of repeated samples. This one either did or did not, and the data cannot say which." Beside it: "This is not the range that holds 95% of the values."
- **Bridge.** "Repeat this study" sets the simulation's population to the sample's mean and SD, labelled as a supposition ("Suppose the population looked like this"). The simulation, in turn, shows the newest sample's values above its interval.
- **Warnings.** Fewer than 2 values; all values equal (zero width); n under 30 with strong skew or an outlier (4.2.7). Always stated: the values must be independent and from the population you mean, which the tool cannot check.

### U1-U3. Home page tool cards (D121)
- One card per tool from the registry: category (sentence case), name, one line, and a graphic in its own area below the text, never behind it. The whole card is one link.
- **Graphics.** Intervals settling around a line (one misses); a histogram filling under a curve; a density changing shape; two overlapping curves moving apart; darts under an arc; a walk across contours; a ball descending contours; a wiggly line relaxing to a smooth one.
- **Motion.** Still by default. Plays once on hover or keyboard focus, and once on a touch screen when the card is first mostly on screen; each run under 5 seconds, so no pause button is needed (WCAG 2.2.2). SVG shapes moved with `transform` and `opacity` only (D117). Reduced motion: always still.
- The Galton board hero stays, shorter, so the first row of cards shows on a laptop screen.

### V1-V10. The other tools (D122)
Every tool gets: headline numbers through `Readouts`, controls hidden when they do not apply, one main figure sized to the panel, labels that never sit on a line. Seen at briefing on the prototype:

| Tool | To fix or add |
|---|---|
| CLT | Population, one sample and the pile of means on one page as three linked panels; the newest sample's mean drops into the pile |
| Distribution explorer | Taller figure; "Central" buttons as one segmented row; then the V3 and V4 additions |
| Power | "No effect", "d = 0.50" and "80% target" labels sit on their curves; α, β and power named on the areas themselves |
| Monte Carlo | The board is 324 px wide in an 864 px panel; put the running estimate beside it |
| MCMC | The contour plot is 364 px wide; put the two traces beside it, sharing its axes |
| Gradient descent | As MCMC: contour and loss side by side; the empty loss plot at step 0 explains itself |
| Bias and variance | The faint fits need a contrast check on dark; training and test error labelled on their lines |

---

## 4. The math and reference values

All reference values below were computed with scipy 1.18.1 (independent of anything we will write) and rounded to 9 decimals. Tests use absolute tolerance 1e-9 (normal) and 1e-8 (t), unless stated. I will save the generating script in the repo in step A4.1 so every number can be regenerated.

### 4.1 Shared building blocks

**Notation.** A finite population has values x₁…x_N. μ = (1/N)Σxᵢ. σ² = (1/N)Σ(xᵢ−μ)² (divisor N). S² = (1/(N−1))Σ(xᵢ−μ)² (divisor N−1), so S² = σ²·N/(N−1). A sample of size n has x̄ and s² = (1/(n−1))Σ(xᵢ−x̄)².

**CHOICE: which "population variance" is the truth depends on how you sample.**
- Sampling **with** replacement (draws are iid from the population): E[s²] = σ² (divisor N). Var(x̄) = σ²/n.
- Sampling **without** replacement: E[s²] = S² (divisor N−1). Var(x̄) = (S²/n)(1 − n/N) = (σ²/n)·(N−n)/(N−1).
Both are tested by exact enumeration (4.1.5). This is the single most common place for an off-by-one error in finite-population work.

#### 4.1.1 RNG tests (no external reference exists for our own generator)
- Same seed gives the identical first 1,000 draws; two different seeds differ within the first 5 draws.
- All draws in [0, 1), never 1.
- 1,000,000 uniform draws: mean 0.5 within 5 standard errors (SE = √(1/12)/√n = 0.000289, so ±0.00144); variance 1/12 = 0.083333 within ±0.0005.
- 10 equal bins, chi-square statistic below 27.877 (the 99.9th percentile with 9 df, so a correct generator almost never fails).
- Standard normal draws (1,000,000): mean within ±0.005, variance within ±0.007, skewness within ±0.012 (about 5 SE: SE of mean = 0.001, of variance = √(2/n) = 0.0014, of skewness = √(6/n) = 0.0024).
- A pinned "first five numbers for seed 12345" test is allowed, but is labelled **regression guard**: it proves the generator did not change, not that it is right.

#### 4.1.2 Descriptive statistics
Dataset `[2, 4, 4, 4, 5, 5, 7, 9]`: mean = 5; variance with divisor n = 4; sd (divisor n) = 2; variance with divisor n−1 = 32/7 = 4.571428571; sd (n−1) = 2.138089935. `variance` of one value with ddof=1 must throw.

#### 4.1.3 Normal and t
Normal CDF Φ: Φ(0)=0.5, Φ(1)=0.841344746, Φ(1.96)=0.975002105, Φ(−1.96)=0.024997895, Φ(3)=0.998650102.

Two-sided critical values z₁₋α/₂:

| Level | z |
|---|---|
| 80% | 1.281551566 |
| 90% | 1.644853627 |
| 95% | 1.959963985 |
| 99% | 2.575829304 |

Student t critical values t₁₋α/₂, df:

| df | 90% | 95% | 99% |
|---|---|---|---|
| 1 | 6.313751515 | 12.706204736 | 63.656741163 |
| 2 | 2.919985580 | 4.302652730 | 9.924843201 |
| 4 | 2.131846786 | 2.776445105 | 4.604094871 |
| 9 | 1.833112933 | 2.262157163 | 3.249835542 |
| 14 | 1.761310136 | 2.144786688 | 2.976842734 |
| 19 | 1.729132812 | 2.093024054 | 2.860934606 |
| 24 | 1.710882080 | 2.063898562 | 2.796939505 |
| 29 | 1.699127027 | 2.045229642 | 2.756385904 |
| 49 | 1.676550893 | 2.009575237 | 2.679951974 |
| 99 | 1.660391156 | 1.984216952 | 2.626405457 |
| 999 | 1.646380345 | 1.962341461 | 2.580759637 |

t CDF: `tCdf(0,5)=0.5`, `tCdf(1,1)=0.75` (Cauchy: ½ + arctan(1)/π, checkable by hand), `tCdf(2,5)=0.949030261`, `tCdf(−2.262157163, 9)=0.025`. Property tests: symmetry `tCdf(−x)=1−tCdf(x)`; `tQuantile(p, 10⁶)` equals `normalQuantile(p)` to 1e-5; invalid p (≤0 or ≥1) and df ≤ 0 throw.

**CHOICE (learning, Q5):** how to implement. Normal CDF: erf-based series, or a published rational approximation. Normal quantile: Acklam's algorithm plus one Newton/Halley refinement step, or bisection on the CDF. t CDF: the regularized incomplete beta function via continued fraction. t quantile: bisection or Newton on `tCdf`. Alternative: use the `jstat` package instead of writing these. We decide in A4.3; whichever we choose, the tests are the same.

#### 4.1.4 Finite population correction (FPC)
Population of N, sample n without replacement, sampling distribution of x̄:
- Var(x̄) = (σ²/n)·(N−n)/(N−1), with σ² the divisor-N population variance.
- Same thing in terms of S²: (S²/n)(1 − n/N).
- FPC on the standard error: √((N−n)/(N−1)) when you use σ; √(1−n/N) when you use S or its estimate s.
- n=1 gives factor 1 (σ-form); n=N gives 0 (the sample is the population, no uncertainty).
- Rule of thumb people quote: ignore FPC if n/N < 5%. That is a convention, not a theorem. The tool lets you see the cost.

| N | n | √((N−n)/(N−1)) | √(1−n/N) |
|---|---|---|---|
| 100 | 25 | 0.870388280 | 0.866025404 |
| 1000 | 100 | 0.949157996 | 0.948683298 |
| 50 | 25 | 0.714285714 | 0.707106781 |
| 20 | 19 | 0.229415734 | 0.223606798 |

**CHOICE (logged D4):** the tool uses the σ-form when σ is treated as known, and the s-form when s is used, because that is the form that is correct for each case. The two differ only by √((N−1)/N), which matters for small N (e.g. 20 vs 19 above).

#### 4.1.5 Exact enumeration tests (no randomness at all)
Population {1,2,3,4,5}: μ=3, σ²=2, S²=2.5.
- n=2 **without** replacement: C(5,2)=10 samples. Means: 1.5, 2, 2.5, 3, 2.5, 3, 3.5, 3.5, 4, 4.5. Mean of means = 3. Var of means = 0.75 = (2/2)·(3/4). E[s²] = 2.5 = S².
- n=2 **with** replacement: 25 ordered samples. Var of means = 1.0 = σ²/n. E[s²] = 2.0 = σ².

Population {1,…,10}: μ=5.5, σ²=8.25.
- n=4 without replacement: 210 samples, Var of means = 1.375 (SD 1.173), versus 2.0625 (SD 1.436) with replacement over all 10,000 ordered samples.

These can be checked by hand for the 5-element case. They protect against the mistakes that simulations hide.

### 4.2 Confidence interval tool

#### 4.2.1 Formulas
Three interval types (the third is offered as a demonstration of a common error):

| Type | Interval | Use when |
|---|---|---|
| z, σ known | x̄ ± z₁₋α/₂ · (σ/√n) · f | σ is known (rare; a teaching case) |
| t, σ unknown | x̄ ± t₁₋α/₂,n−1 · (s/√n) · f | the standard case |
| z with s (shortcut) | x̄ ± z₁₋α/₂ · (s/√n) · f | what people do when they skip t; undercovers at small n |

f = 1 with replacement or N infinite. Without replacement from finite N: f = √((N−n)/(N−1)) for the σ-known row, √(1−n/N) for rows that use s (4.1.4).
Half-width = crit·SE. Width ∝ 1/√n, so halving the width needs four times the sample (z check: width at n=5 is 1.753045081, at n=20 it is 0.876522541).

**Strictly speaking:** the t interval is exact only if the population is normal. For other populations it is approximate, and the FPC version is approximate even for normal ones because x̄ without replacement from a stored finite population is not exactly normal. The explainer says this.

#### 4.2.2 Custom inputs and validation
- **N** (population size): integer from 2 up to 100,000, or "very large (treat as infinite)". Default: infinite.
- **n** (sample size): integer from 2 (t needs s) up to 500. Without replacement and finite N: n ≤ N. If you change N below n the tool sets n = N and says so, never silently.
- **Confidence level:** 80, 90, 95, 99 (segmented; free entry later).
- **With/without replacement:** only meaningful when N is finite. When N is infinite the control is disabled and says why.
- **FPC on/off** (finite N, without replacement): on by default. Turning it off is how the "ignored the correction" error is demonstrated.
- **Source population shape:** normal, skewed (exponential), uniform. Finite populations are generated from this with the seed, then fixed.
- n=N without replacement: the interval has zero width with FPC, and the tool shows "the sample is the whole population" instead of a degenerate picture.
- The "truth" line is μ of the stored population (finite mode) or the distribution mean (infinite mode).

#### 4.2.3 Worked examples (formula tests for `intervals.ts`)
Given x̄ = 100, s = 15 (and σ = 15 for the known case), n = 25:

| Case | Half-width | Interval |
|---|---|---|
| t, 95% (t=2.063898562) | 6.191695685 | [93.808304315, 106.191695685] |
| z σ-known, 95% | 5.879891954 | [94.120108046, 105.879891954] |
| t, 99% (t=2.796939505) | 8.390818514 | [91.609181486, 108.390818514] |
| z σ-known, 99% | 7.727487911 | [92.272512089, 107.727487911] |
| t, 95%, N=100 FPC (s-form 0.866025404) | 5.362165756 | [94.637834244, 105.362165756] |
| z σ-known, 95%, N=100 FPC (σ-form 0.870388280) | 5.117789043 | [94.882210957, 105.117789043] |

Hand check for the first row: SE = 15/√25 = 3; 2.063898562 × 3 = 6.191695686. A zero-width case: n = N with FPC gives half-width 0.

#### 4.2.4 Calibration tests for the simulation (B1)
Seeded, so deterministic, but the thresholds are derived from theory below, written before the code exists, and must not be tuned to pass. Binomial standard error of an observed coverage proportion p over m intervals is √(p(1−p)/m): for p=0.95, m=10,000 it is 0.00218. Band = ±3 SE.

| Scenario (normal population, infinite N, 10,000 intervals) | Expected coverage | Accept |
|---|---|---|
| t interval, n=10, 95% | 0.95 | 0.9435 to 0.9565 |
| z σ-known, n=10, 95% | 0.95 | 0.9435 to 0.9565 |
| z with s, n=5, 95% | 0.878440340 (= 2·tCdf(1.959964, 4) − 1) | 0.8686 to 0.8882 |
| z with s, n=10, 95% | 0.918350868 | within ±3 SE of this |
| z with s, n=30, 95% | 0.940327796 | within ±3 SE of this |

Exact coverage of the "z with s" shortcut by n (the common error, computed as 2·tCdf(1.959964, n−1) − 1):

| n | 2 | 3 | 5 | 10 | 20 | 30 | 50 |
|---|---|---|---|---|---|---|---|
| Coverage | 0.699652372 | 0.810937589 | 0.878440340 | 0.918350868 | 0.935166523 | 0.940327796 | 0.944300060 |

Finite population, without replacement, stored population, 10,000 intervals:
- With FPC on: coverage within ±3 SE of 0.95 (approximate, because the population is finite and not exactly normal; if it misses we diagnose, we do not widen).
- With FPC **off** (the error): coverage rises above nominal because intervals are too wide. Expected under a normal approximation for σ-known intervals: N=100, n=25 → 0.9757; N=100, n=50 → 0.9942; N=100, n=90 → about 0.9999999; N=1000, n=100 → 0.9611. Test: coverage with FPC off is greater than coverage with FPC on, and for N=100, n=50 it exceeds 0.985.

The width readout compares to theory: z known, σ=1, 95%: width 1.753045081 (n=5), 1.239590065 (n=10), 0.715677657 (n=30). For t, expected width is 2·t·σ·c₄(n)/√n with c₄(n) = √(2/(n−1))·Γ(n/2)/Γ((n−1)/2): 2.334292564 (n=5), 1.391597058 (n=10), 0.740403170 (n=30). The t interval is wider on average, which is the price of not knowing σ.

#### 4.2.5 Readouts
Captured k of m; observed % = k/m; promised % (the level); a "simulation error band" ±1.96·√(p(1−p)/m) with p the promised level. Example: after 100 intervals expect 95% ± 4.3 points about 95% of the time; after 1,000, ± 1.4; after 10,000, ± 0.4. Showing the band stops the visitor from concluding that 92 of 100 means the method is broken.

#### 4.2.6 Common errors (each becomes a "common misreading / correct reading" callout)
1. **"There is a 95% probability the true mean is in this interval."** Correct: 95% of intervals built this way capture the mean; this one either does or does not. The figure shows it directly: the mean never moves, the intervals do.
2. **"95% of the data lies inside the interval."** Correct: the interval is about the mean. Data spread is σ, the interval width is about 2·1.96·σ/√n. A prediction interval is a different object.
3. **"A new sample's mean will fall in this interval 95% of the time."** Correct: about 83.4% (σ known: 2Φ(1.96/√2) − 1 = 0.834223727), because the new mean has its own error. Offered as a try-this.
4. **Using z when σ is estimated.** Shown by the "z with s" option: at n=5 only 87.8% coverage, at n=10 91.8%.
5. **Forgetting FPC when sampling a large share of a small population** (intervals too wide, coverage near 100%), and the reverse error of applying FPC to a sample drawn with replacement (intervals too narrow, coverage below nominal).
6. **Dividing by n instead of n−1 for s** (intervals too narrow; test data above).
7. **"Higher confidence is just better."** The width grows with the critical value; 99% intervals at n=25 are 8.39 half-width versus 6.19 at 95% (table 4.2.3).
8. **"Doubling n halves the width."** It takes four times n.
9. **Wrong population:** a convenience sample, or non-independent draws, breaks the guarantee for any n. The tool cannot show this, but the explainer says it.

#### 4.2.7 One sample of your own data (T1; written at briefing, D120)
R 4.5.3, `t.test(x, conf.level = )`, `formatC(digits = 10)`. Tolerance `|actual − expected| ≤ 1e-9 · max(1, |expected|)`, except p values, which are relative 1e-8. Script: `docs/steps/T-reference.R`.

Sample A (minutes, made up): 22, 25, 27, 28, 30, 31, 31, 33, 35, 36, 38, 44. n = 12, mean 31.66666667, s 6.035249989, SE 1.742226603, median 31.

| Level | Critical t (11 df) | Interval |
|---|---|---|
| 80% | 1.363430318 | 29.2912621 to 34.04207124 |
| 90% | 1.795884819 | 28.53782836 to 34.79550497 |
| 95% | 2.20098516 | 27.83205177 to 35.50128156 |
| 99% | 3.105806516 | 26.25564793 to 37.0776854 |

| Reference value | t | Two-sided p |
|---|---|---|
| 30 | 0.9566302478 | 0.3593064195 |
| 35 | −1.913260496 | 0.08208574712 |
| 40 | −4.783151239 | 0.0005685265739 |

**Confidence curve.** For a value v, the level whose interval ends exactly at v is 1 − p(v), p from the two-sided one-sample t test of v. For v = 35: level 0.9179142529, interval 28.33333333 to 35. So v is inside the interval at level L exactly when p(v) > 1 − L; tested over a grid. The curve is drawn from the ends mean ± t(df, (1 + L)/2) · SE at each level, never as a density.

Sample B (skewed, made up): 1, 1, 2, 2, 3, 3, 4, 5, 8, 31. n = 10, mean 6, s 9.030811456, SE 2.855793332, 95% interval −0.4602533416 to 12.46025334. Its lower end is below 0 although every value is positive: a sign the t interval fits this sample poorly.
Two values, 4 and 6: SE 1, 95% interval −7.706204736 to 17.70620474 (critical t 12.70620474).
Typed summary, mean 52.4, s 8.3, n 36: 95% interval 49.59168403 to 55.20831597; against 50, t = 1.734939759, p = 0.09155094526.

**Shape warning (CHOICE).** Options: a normality test (weak at small n, where the warning matters, and over-sensitive at large n), or simple descriptive rules. Decision: rules, used only when n < 30: adjusted sample skewness |G₁| > 1 (4.2.7 A: 0.4442011896, no warning; B: 2.864851595, warning), or any value outside Tukey's fences, quartiles by R's type 7 (A: fences 16.5 to 46.5, none outside; B: −2.125 to 8.875, 31 outside). The cut-offs are conventions, and the copy calls the message a prompt to look at the dots, not a test.

**Range of single values.** A 95% prediction interval for one new value of sample A is 17.84076603 to 45.4925673, against 27.83 to 35.50 for the mean. Used in the explainer for the "95% of the data" misreading; it assumes a normal population.

Proportion, for later (Wilson, `prop.test(correct = FALSE)`): 12 of 40, 0.1807484523 to 0.4543001882; 0 of 20, 0 to 0.1611251581; 20 of 20, 0.8388748419 to 1.

### 4.3 Central limit theorem tool

#### 4.3.1 Statement and what is checked
For iid draws with mean μ and variance σ² (finite), the distribution of x̄ approaches N(μ, σ²/n) as n grows; equivalently √n(x̄−μ)/σ approaches N(0,1). Moments of x̄ for iid draws: mean μ, SD σ/√n, skewness γ/√n, excess kurtosis κ/n, where γ and κ are the source's skewness and excess kurtosis. The tool shows the simulated values next to these.

#### 4.3.2 Source distributions and reference moments (tests for C1)

| Source | Mean | Variance | SD | Skewness | Excess kurtosis |
|---|---|---|---|---|---|
| Uniform(0,1) | 0.5 | 1/12 = 0.083333333 | 0.288675135 | 0 | −1.2 |
| Exponential(1) | 1 | 1 | 1 | 2 | 6 |
| Bernoulli(p=0.1) | 0.1 | 0.09 | 0.3 | 2.666666667 | 5.111111111 |
| Lognormal(0,1) | 1.648721271 | 4.670774270 | 2.161197 | 6.184877139 | 110.936392176 |

Sampler tests: 1,000,000 draws, mean and variance within 5 SE of the table (SE of mean = SD/√m). Skewness of heavy-tailed sources is **not** tested by simulation (lognormal sample skewness converges very slowly); only the formulas are tested. Bernoulli: observed proportion of ones within 5 SE of p.

**CHOICE / flag:** lognormal(0,1) is included to show n=30 is not magic: its source skewness is 6.18, so x̄ at n=30 still has skewness 1.13. Q6: whether to also offer a bimodal source (nice picture, adds a mixture sampler and its moments) or Cauchy (the case where the CLT fails: infinite variance; no theory line to compare).

#### 4.3.3 Custom inputs and the finite-population cases
- **N** (population size): integer 2 to 100,000, or infinite (draw from the distribution). In finite mode a population of N values is drawn once from the chosen source with the seed and then fixed; the "truth" is that population's own μ and σ (divisor N).
- **n** (sample size): 1 to 500. n=1 shows the source shape itself. Without replacement: n ≤ N.
- **Number of samples (means)** per run: 100 to 10,000, with add-more.
- **With/without replacement** (finite N only).
- The theory curve uses SD(x̄) = σ/√n, or σ/√n · √((N−n)/(N−1)) without replacement.

Reference values, exact (enumeration): population {1,…,10}, n=4:

| Scheme | Samples | Var of x̄ | SD of x̄ |
|---|---|---|---|
| Without replacement | 210 | 1.375 | 1.172604 |
| With replacement | 10,000 | 2.0625 | 1.436141 |

Population {1,…,5}, n=2: without 0.75 (10 samples), with 1.0 (25 samples). Mean of x̄ is μ in every case (unbiased in both schemes).

**Where the CLT is delicate with finite N:** the finite-population version needs both n and N−n large (Hájek). When n is close to N the sampling distribution is not normal at all: at n=N it is a single point. The tool lets you see this by pushing n toward N.

#### 4.3.4 Exact sampling distribution for one check (C2)
For Exponential(1), x̄ of n draws is exactly Gamma(shape n, scale 1/n). Use it as the "answer key" for the simulation and for how close the normal curve is:

| n | P(x̄ ≤ 1) | P(x̄ ≤ 1.5) | normal approx of P(x̄ ≤ 1.5) | Exact 2.5% / 97.5% points |
|---|---|---|---|---|
| 2 | 0.593994150 | 0.800851727 | 0.760249939 | 0.121104639 / 2.785821695 |
| 5 | 0.559506715 | 0.867938144 | 0.868223761 | 0.324697278 / 2.048317735 |
| 30 | 0.524283014 | 0.992662801 | 0.996915050 | 0.674695801 / 1.388294581 |

Note the median-side error: even at n=30 the exact P(x̄ ≤ 1) is 0.524, not 0.5, because the distribution is still skewed (skewness 2/√30 = 0.365148372).

Skewness and kurtosis of x̄ for Exponential(1): n=5: skewness 0.894427191, excess kurtosis 1.2, SD 0.447213595; n=30: 0.365148372, 0.2, 0.182574186; n=100: 0.2, 0.06, 0.1.
Simulation tests: 20,000 means at n=30: mean within 5 SE of 1 (SE = 0.1826/√20,000 = 0.00129), SD within 3% of 0.182574. Simulated CDF at 1.5 within 3 SE of 0.992663 (SE = √(p(1−p)/20,000) = 0.0006).

**"How normal is it" readout:** Kolmogorov distance between the empirical CDF of the m means and the normal CDF. Test the function itself on a case computed by hand: data [0.1, 0.4, 0.7] against the Uniform(0,1) CDF F(x)=x gives D = 0.3 (the largest gap is at 0.7, where the empirical CDF jumps from 2/3 to 1). Interpretation caution in the explainer: with m = 1,000 means, a KS distance under 0.043 is statistically indistinguishable from normal at the 5% level (1.358/√m); that does not mean the CLT "has kicked in", only that the visible error is smaller than the simulation noise.

#### 4.3.5 Common errors
1. **"The CLT says large samples make the data normal."** Correct: the data stay exactly as skewed; only the distribution of the sample mean approaches normal. The tool draws both panels so the visitor sees the source never changes.
2. **"n = 30 is always enough."** It depends on the source: Exponential at n=30 still has skewness 0.37, and the chance of landing below the true mean is 52.4%, not 50% (table in 4.3.4); lognormal(0,1) has skewness 1.13 at n=30.
3. **Confusing SD of the data with SD of the mean (standard error).** The tool shows both numbers: σ and σ/√n.
4. **"The CLT works for any distribution."** It needs finite variance. Cauchy is the counterexample (Q6).
5. **Applying it to non-independent data** (time series, clusters). The tool draws iid by construction and says that is the assumption.
6. **Ignoring the finite population correction** when a big share of a small population is sampled (SD of means 1.436 vs correct 1.173 at N=10, n=4).
7. **"More simulated samples means the CLT is more accurate."** More simulated means reduce simulation noise only. n controls the CLT approximation; the number of repetitions controls how clearly you see it.

### 4.4 Distribution library and explorer (F1, G1; written at briefing, D73, D75)
The full reference sets live in the test files (`lib/stats/distributions-families.test.ts`, `tools/distribution-explorer/model.test.ts`), the R call beside each value; R 4.5.3, printed with `formatC(v, digits = 10, format = "g")`. Tolerance: `|actual − expected| ≤ 1e-9 · max(1, |expected|)`; tails below 1e-6 relative 1e-8.

**4.4.1 Special functions.** P(a, x) = γ(a, x)/Γ(a) and Q = 1 − P, each computed directly (series for x < a + 1, Lentz continued fraction otherwise; Numerical Recipes 6.2). CHOICE inverse method: Newton (fast, can overshoot near 0) or bisection to adjacent doubles (slow, monotone, exact to the last bit); recommendation and decision: bisection (D73), the cost is invisible at tool sizes. Reference values: `pgamma(15, 10)` = 0.9301463393 and `pgamma(15, 10, lower.tail = FALSE)` = 0.0698536607; `pgamma(0.001, 2.5)` = 9.508534599e-09; `qgamma(0.05, 0.5)` = 0.00196607; `qbeta(0.975, 10, 2)` = 0.9771688017; `lbeta(100, 200)` = −192.1341923.

**4.4.2 Families.** Normal(μ, σ), Student t(ν > 0, real), Gamma(shape k, scale θ), Chi-square(k) = Gamma(k/2, 2), Exponential(rate λ), Beta(a, b), F(d₁, d₂), Cauchy(x₀, γ), Lognormal(μ, σ of the log), Binomial(n, p), Poisson(λ). F cdf = I_{d₁x/(d₁x+d₂)}(d₁/2, d₂/2); binomial cdf(k) = I_{1−p}(n − k, k + 1); Poisson cdf(k) = Q(k + 1, λ). Discrete quantile: smallest integer k with cdf(k) ≥ p (R's convention). Reference values, one per family (all in the test file): `dt(2, 5)` = 0.06509031033; `pgamma(3, 2.5, scale = 1.5)` = 0.4505840486; `qchisq(0.95, 10)` = 18.30703805; `pexp(2, 0.5)` = 0.6321205588; `qbeta(0.5, 2, 5)` = 0.2644499833; `pf(3, 10, 3)` = 0.8016171108; `qcauchy(0.975, 2, 0.5)` = 8.353102368; `plnorm(3, 0, 1)` = 0.8640313924; `pbinom(30, 60, 0.5)` = 0.5512890865; `ppois(25, 25.5)` = 0.5132254615.

**4.4.3 Moments and sanity checks (D72).** t: mean 0 for ν > 1 (else undefined), variance ν/(ν − 2) for ν > 2, infinite for 1 < ν ≤ 2. F: mean d₂/(d₂ − 2) for d₂ > 2, variance 2d₂²(d₁ + d₂ − 2)/(d₁(d₂ − 2)²(d₂ − 4)) for d₂ > 4. Cauchy: undefined. Checks: every density integrates to 1 (composite Simpson between quantile cuts, 1e-8), every mass function sums to 1, cdf non-decreasing from 0 to 1, `quantile(cdf(x)) = x` and `cdf(quantile(p)) = p` over a grid, moments equal the closed forms and (light-tailed families) numerical integration.

**4.4.4 Explorer.** Probability of the shaded region: F(b) − F(a) (continuous), F(b) − F(a − 1) (discrete, ends included). Defaults: Normal(0, 1), central 95% snapped to −1.96 to 1.96: `pnorm(1.96) - pnorm(-1.96)` = 0.9500042097. Student t(5) central 95%: `qt(0.975, 5)` = 2.570581836, snapped 2.57: `pt(2.57, 5) - pt(-2.57, 5)` = 0.9499646831. Cauchy(0, 1) clipped to the axis −10 to 10: `2 * atan(10) / pi` = 0.9365489651; its central 99%: `qcauchy(0.995)` = 63.65674116. Binomial(20, 0.3) central 95%: `qbinom(c(0.025, 0.975), 20, 0.3)` = 2, 10; `pbinom(10, 20, 0.3) - pbinom(1, 20, 0.3)` = 0.9752179238. Probability beyond the axis for Normal(3, 3): `pnorm(-8, 3, 3) + pnorm(8, 3, 3, lower.tail = FALSE)` = 0.04791321866.

### 4.5 Power and sample size (G4; written at briefing, D78)
Reference values in `lib/stats/power.test.ts` and `tools/power-and-sample-size/model.test.ts`, the R call beside each.

**4.5.1 Design.** One sample of n: ν = n − 1, δ = d√n. Two samples of n each: ν = 2n − 2, δ = d√(n/2). Critical value t(ν, 1 − α/2) two-sided, t(ν, 1 − α) one-sided ("greater"). `qt(0.975, 38)` = 2.024394164.

**4.5.2 Noncentral t.** CHOICE cdf method: numerical integration over the chi-square (simple, slow, tolerance-bound) or the Poisson-weighted incomplete-beta series (Lenth 1989, AS 243; what R's `pnt` uses); recommendation and decision: the series, summed directly over j within λ ± (10√λ + 10), λ = δ²/2; t < 0 by reflection. Density by the identity R's `dnt` uses. Every reference value was also checked against numerical integration in R (`integrate`, rel.tol 1e-13): differences below 1e-12. `pt(2, 10, 1.5)` = 0.6591540724; `pt(2.5, 38, 2.5)` = 0.4935518717; `pt(1, 4, 8)` = 2.222220383e-11 (checked to absolute 1e-14); `dt(3, 20, 4)` = 0.2430256171.

**4.5.3 Power.** Two-sided power = 1 − F(t*; ν, δ) + F(−t*; ν, δ) (both tails, as `power.t.test(strict = TRUE)`); one-sided 1 − F(t*; ν, δ). `power.t.test(n = 20, delta = 0.5, sd = 1, strict = TRUE)$power` = 0.3379390289; at n = 64: 0.8014595579; one-sided at n = 20: 0.4633743493. Limit (D72): at d = 0 the power equals α exactly. Simulation (D72): 20,000 seeded t tests per case (seed 20261216) agree with the computed power within 4 standard errors, √(p(1 − p)/20000), a band fixed before running.

**4.5.4 Sample size.** Smallest whole n ≥ 2 with power ≥ target, found by doubling then bisection (no formula), up to 100,000. `ceiling(power.t.test(power = 0.8, delta = d, sd = 1, strict = TRUE)$n)`: d = 0.5 → 64, d = 0.25 → 253, d = 0.2 → 394; one-sample d = 0.5 → 34; one-sided d = 0.5 → 51. Normal approximation for the explainer: 2(z₀.₉₇₅ + z₀.₈)²/0.25 = 62.79103787.

**4.5.5 Tool model.** d 0 to 1.5 (0.01), n 5 to 200, α 0.01/0.05/0.10, target 80/90/95%. CHOICE range of d: to 2 or more (very large effects) or to 1.5 (covers the usual 0.2/0.5/0.8 and keeps the noncentral density cheap); recommendation and decision: 1.5 (D78); at briefing 401 noncentral-density points took up to 250 ms at δ = 44.7, so the figure uses 201.

### 4.6 Monte Carlo (H1; written at briefing, D82)
Reference values in `tools/monte-carlo/model.test.ts`, the R call beside each (R 4.5.3, `/usr/local/bin/Rscript`, printed with `formatC(v, digits = 10, format = "g")`).

**4.6.1 Targets.** Each target is a curve f inside a box B = [a, b] × [0, h]; the truth is factor × ∫f.
- π: quarter circle f(x) = √(1 − x²) on [0, 1], h = 1, factor 4. Truth `pi` = 3.141592654; hit probability p = π/4 = 0.7853981634.
- x²: on [0, 1], h = 1. Truth 1/3; p = 1/3.
- sin(πx): on [0, 1], h = 1. Truth `2/pi` = 0.6366197724; p the same.
- Bell: the standard normal density on [−3, 3], h = 0.4 (above `dnorm(0)` = 0.3989422804). Truth `pnorm(3) - pnorm(-3)` = 0.9973002039; p = truth/2.4 = 0.4155417516.

**4.6.2 Estimator and standard error.** With n darts uniform in B and H of them on or under the curve (H ~ Binomial(n, p)), the estimate is factor × |B| × H/n. It is unbiased, and its standard error is SE(n) = factor × |B| × √(p(1 − p)/n) = c/√n. c: π `4*sqrt(pi/4*(1-pi/4))` = 1.642183368; x² `sqrt(1/3*2/3)` = 0.4714045208; sin `sqrt(2/pi*(1-2/pi))` = 0.4809730115; bell `2.4*sqrt(p*(1-p))` = 1.182756438. SE for π at n = 100, 1,000, 10,000, 100,000: 0.1642183368, 0.05193039778, 0.01642183368, 0.005193039778. The 95% band is truth ± z × SE(n), z = `qnorm(0.975)` = 1.959963985.
- CHOICE estimator in the tool: hit-or-miss (what the darts show) or the sample mean of f at random x (smaller constant, π: `sqrt(32/3 - pi^2)` = 0.8927834371 against 1.642); recommendation and decision: hit-or-miss, the other named in the explainer.
- CHOICE band: normal approximation or exact binomial quantiles (exact but jagged at small n); recommendation and decision: normal approximation, called "about 95%" in the explainer.
- Darts for 95% of runs within ±0.005 of π: `ceiling((qnorm(0.975)*1.642183368/0.005)^2)` = 414381.

**4.6.3 Darts.** Dart i (from 0) uses its own generator `createRng(intervalSeed(seed, i))` (D47): x first, then y, each uniform; a hit when y ≤ f(x). A run holds at most 100,000 darts; the board shows the first 20,000. Regression guard (our own output, D8): π, seed 12345, 1,000 darts → 782 hits, estimate 3.128.

**4.6.4 Sanity checks (D72).** Over 300 seeds the mean error is within 4 standard errors of 0 and the mean squared error within 4 standard deviations of SE(n)², the bands from the binomial moments (μ₄ = np(1 − p)(1 + 3(n − 2)p(1 − p))) fixed before running; one run of 100,000 darts per target (seed 20261216) within 4 SE; each curve stays inside its box and its Simpson area equals truth/factor.

**4.6.5 Tool views.** Running estimate against log₁₀ n on [0, 5], sampled at 90 checkpoints round(10^(k/20)) without repeats, plus the current n; y axis truth ± z × SE(10) (π: 2.12377556 to 4.159409747). Error panel: log₁₀ |error| and the straight line log₁₀ SE(n) = log₁₀ c − ½ log₁₀ n (π: log₁₀ c = 0.2154216492), y axis whole decades from ⌊log₁₀ c⌋ − 3 to ⌈log₁₀ c⌉, an exact estimate drawn on the floor. Play adds 1 dart per frame below 100, then a tenth of the current power of ten: 370 frames to 100,000.

### 4.7 MCMC (H4; written at briefing, D85)
Reference values in `lib/stats/mcmc.test.ts` and `tools/mcmc/model.test.ts`, the R call beside each.

**4.7.1 Targets** (normalised densities, so the tests can check them; the sampler uses only log-density differences).
- Correlated normal: mean (0, 0), variances 1, correlation ρ = 0.9; π(x, y) = `dnorm(x) * dnorm(y, 0.9*x, sqrt(0.19))`. View [−4, 4]². At (0.5, 0.3): 0.3036978491; peak at (0, 0): 0.3651264807.
- Banana: x ~ N(0, 1), y | x ~ N(x² − 1, 0.5²); π = `dnorm(x) * dnorm(y, x^2 - 1, 0.5)`. Mean (0, 0); Var x = 1, Cov = 0, Var y = Var(x²) + 0.25 = 2.25. View x [−4, 4], y [−3, 5]. At (1, 0.2): 0.1782211853; peak at (0, −1): 0.3183098862.
- Two peaks: equal mixture of N((2, 2), 0.6² I) and N((−2, −2), 0.6² I). Mean (0, 0); Var = 0.36 + 4 = 4.36, Cov = 4. View [−4, 4]². At the peak (2, 2): 0.2210485321; at (0, 0): 6.607290284e-6.
- Checks (D72): each density integrates to 1 on a trapezoid grid and its first and second moments match the values above.

**4.7.2 Algorithm.** Random-walk Metropolis-Hastings: from (x, y) propose (x + w z₁, y + w z₂), z standard normal, and accept when log π(proposal) − log π(current) ≥ 0 or u < exp(that difference), u uniform; a rejection repeats the current point. Step i (from 1) uses `createRng(intervalSeed(seed, i − 1))`: z₁, z₂, then u. Start (−3, 3) for every target.
- CHOICE proposal: one width for both directions (the textbook sampler, one control) or a covariance adapted to the target (faster, hides the lesson); recommendation and decision: one width.
- CHOICE start: at the mode (no warm-up to see) or off the target at (−3, 3) (burn-in is visible); recommendation and decision: (−3, 3).
- CHOICE readouts: running means over every point from the start (what the trace shows) or after a burn-in (a second setting to explain); recommendation and decision: every point, burn-in explained in the explainer.

**4.7.3 Acceptance at stationarity (correlated normal).** For a normal target with covariance Σ and proposal step z ~ N(0, w² I), given z the log ratio is −zᵀΣ⁻¹x − q/2 with q = zᵀΣ⁻¹z, and zᵀΣ⁻¹x ~ N(0, q) when x ~ π, so α(w) = E_z[2Φ(−√q/2)]. R `integrate` over z (rel.tol 1e-10), widths 0.1, 0.25, 0.5, 1, 2, 3: 0.8938604846, 0.7450215426, 0.5459372002, 0.3139254526, 0.1377390434, 0.07513329469. Cross-checks: for Σ = I the same integral equals 1 − w/√(w² + 4); 2,000,000 simulated steps in R at w = 1 gave 0.31387. Test: 20,000 one-step trials from exact draws of π, binomial band of 4 SE.

**4.7.4 Long-run behaviour (D72).** 40 chains (seeds 1 to 40) of 6,000 steps, first 1,000 dropped, reproduce E x, E y, E x², E xy, E y² within 4 standard errors taken from the spread of the 40 chain averages (in effect sd/√(effective sample size)): correlated at width 0.5, banana at width 1, two peaks at width 2.5. Two peaks at width 0.2: 20 chains of 3,000 steps each stay in the peak they find (after step 500 none comes within 2 of the other centre) and both peaks are found.

**4.7.5 Tool model.** Width 0.05 to 3 in steps of 0.05 (default 1); at most 10,000 steps; contours on a 101 × 101 grid over the view at peak × exp(−r²/2), r = 3, 2, 1 (for a normal target the ellipses that hold 1 − e^(−r²/2) = 98.9%, 86.5% and 39.3%); up to 2,000 visited points drawn, evenly strided; the last 25 moves joined; trace at most about 1,000 points on a step axis from the ladder 100, 200, 500, 1,000, 2,000, 5,000, 10,000. Regression guard (our own output, D8): defaults, 1,000 steps → 315 accepted.

### 4.8 Optimisers (I1; written at briefing, D89)
Reference values in `lib/stats/optimise.test.ts` and `tools/gradient-descent/model.test.ts`, the R call beside each (R 4.5.3, `/usr/local/bin/Rscript`, printed with `formatC(v, digits = 10, format = "g")`; scripts in `docs/steps/I1.md`). Tolerance `|actual − expected| ≤ 1e-9 · max(1, |expected|)`.

**4.8.1 Surfaces.** Deterministic; no random numbers.
- Bowl: the least-squares loss of a line through five points, L(a, b) = (1/2n) Σ (yᵢ − a − b xᵢ)², x = 0, 1, 2, 3, 4, y = 1.2, 1.3, 1.8, 2.7, 3. Minimum `coef(lm(y ~ x))` = (1, 0.5), loss `sum(resid(fit)^2)/10` = 0.016. Start (−1.5, −0.5), loss 11.141. Hessian H = XᵀX/5, eigenvalues 6.701562119 and 0.2984378813 (condition number 22.46). View a −2 to 4, b −1 to 2.
- Rosenbrock: (1 − x)² + 100(y − x²)², minimum 0 at (1, 1); start (−1.2, 1), loss 24.2, gradient (−215.6, −88). View x −2 to 2, y −1 to 3.
- Saddle: x²/2 + y⁴/4 − y²/2: a saddle at (0, 0) (loss 0), minima −0.25 at (0, ±1). Start (−2.5, 0.001), just off the ridge y = 0 (started on it, gradient descent stops at the saddle). View x −3 to 3, y −2 to 2.

**4.8.2 Optimisers.** Gradient descent θ ← θ − ηg. Momentum (heavy ball, PyTorch's form) v ← 0.9v + g, θ ← θ − ηv. Adam (β₁ 0.9, β₂ 0.999, ε 1e−8) with bias correction. Rates 1, 2, 5 × 10ᵏ from 0.0001 to 1; defaults bowl 0.1, Rosenbrock 0.002, saddle 0.05.
- CHOICE momentum form: PyTorch's v = βv + g, or the averaged v = βv + (1 − β)g (steps ten times smaller on a steady slope); recommendation and decision: PyTorch's, the form learners meet in libraries.
- CHOICE learning rate: one shared rate or one per optimiser; recommendation and decision: one shared rate, so the race compares them at the same rate and each optimiser's own range of good rates shows.

**4.8.3 Runs.** Bowl, gradient descent and momentum by closed forms (matrix powers): gd η 0.1 step 100 = (0.9075196487, 0.5324403556); momentum η 0.1 step 100 = (1.00350135, 0.4934081672). Loops in R: Adam bowl η 0.1 step 100 = (0.8266800259, 0.5611011273); Rosenbrock gd η 0.002 step 100 = (−0.7821342911, 0.6198188301), Adam η 0.05 step 100 = (−0.9076330091, 0.8290034094); saddle momentum η 0.05 step 100 = (0.01246155778, 1.001268405); saddle gd x after 100 steps −2.5 × 0.95¹⁰⁰ = −0.01480132305.

**4.8.4 Divergence.** A run diverges at the first step whose loss is not finite or whose coordinate exceeds 1,000 in size; the path ends there. On the bowl gradient descent converges exactly when η < 2/λ_max = 0.2984378813, momentum when η < 2(1 + 0.9)/λ_max = 0.5670319744. First divergent step (R): gradient descent η 0.31 → 86, 0.5 → 8, 1 → 4; momentum η 0.6 → 13, 1 → 5; Rosenbrock η 0.1: gradient descent and momentum → 2.

**4.8.5 Tool model.** 2,000 steps; "reached" = the first step within 0.01 of the minimum (R): bowl η 0.1: gradient descent 176 (also by the closed form), momentum 85, Adam 165; η 0.2: gradient descent 87; η 0.5: momentum 98, Adam 86; Rosenbrock η 0.002: momentum 596, the others not by 2,000 (gradient descent 0.2004214081 away, Adam 1.848629411); η 0.1: Adam 972; saddle η 0.05: 179, 90, 85 (gradient descent's loss still 0.2416724581 above the minimum at step 100). Contours at the minimum plus 0.01, 0.03, 0.1, …, 1,000 on a 101 × 101 grid; loss chart log₁₀(loss − minimum) from −8 to ⌈log₁₀ of the gap at the start⌉. Sanity checks (D72): every gradient equals central differences of its loss over the view; every optimiser reaches the least-squares solution (1, 0.5) within 1e−9 by step 2,000 at η 0.1; the bowl's gradient-descent loss never rises below the stability limit; on the saddle's ridge gradient descent stops at (0, 0).

### 4.9 Bias and variance (I4; written at briefing, D92)
Reference values in `lib/stats/polyfit.test.ts` and `tools/bias-variance/model.test.ts`, the R call beside each (script in `docs/steps/I4.md`). Tolerance 1e-9 relative (coefficients and decomposition 1e-8).

**4.9.1 Data.** True curve f(x) = sin 2πx on [0, 1]. n ∈ {10, 20, 40} fixed points xᵢ = (i + 0.5)/n; noise SD σ ∈ {0.1, 0.3, 0.5}; degree 0 to 9; defaults degree 3, σ 0.3, n 10, seed 12345. Data set j (j = 0 is the visitor's) is yᵢ = f(xᵢ) + σZᵢ with one normal draw per point from `createRng(intervalSeed(seed, j))` (D47).
- CHOICE design: fixed evenly spaced x (bias and variance are exact, given the design) or random x (closer to practice, no closed form); recommendation and decision: fixed.
- CHOICE test error: the exact expected squared error at a new point, x uniform on [0, 1], y = f(x) + noise (σ² + ∫(f − fit)², by 40-point Gauss-Legendre, exact for polynomials to degree 79), or a simulated test set (adds its own noise); recommendation and decision: exact.

**4.9.2 Fit.** Least squares in t = 2x − 1 (monomials), by Householder QR, never the normal equations: at n = 10, degree 9, `kappa(X, exact = TRUE)` = 8496.618068 and `kappa(crossprod(X), exact = TRUE)` = 72192518.52. R's `lm` (LINPACK QR) gives the reference coefficients, for example degree 3 on 8 test points: 0.0765625, −2.593083003, −0.2142857143, 2.660467284. Leverage hᵀ(XᵀX)⁻¹h at x = 0.3: 0.4219126472.

**4.9.3 Exact decomposition.** Expected test error = σ² + bias² + variance, with bias² = ∫(f − f̄)², f̄ the fit to the noiseless values f(xᵢ), and variance = σ² ∫ hᵀ(XᵀX)⁻¹h dx; expected training error = RSS₀/n + σ²(n − p)/n, p = d + 1 (R `integrate`, rel.tol 1e-13). n 10, σ 0.3: degree 1: bias² 0.196256561, variance 0.01809090909, expected test 0.3043474701; degree 3: 0.004820709696, 0.03799779474, 0.1328185044 (the lowest of the ten degrees); degree 9: 3.323730891e−9, 14.36012273, 14.45012273, expected training error 0. With σ 0.1 the lowest is at degree 5. Variance scales with σ²: at n 40, degree 9 it is 0.002653817446 for σ 0.1, so 9 × that = 0.0239 for σ 0.3.

**4.9.4 From 100 data sets.** The tool also estimates bias² (from the mean of 100 fits; its expectation is bias² + variance/100) and variance (from their spread, divisor 99; expectation exactly the variance). With S = σ²(XᵀX)⁻¹ and G = ∫hhᵀ, the variance estimate has variance 2 tr((GS)²)/99 and the bias² estimate 4cᵀSc/100 + 2 tr((GS)²)/100², c = ∫(f − f̄)h; tests use 4 of these standard deviations, fixed before running. Sanity checks (D72): residuals orthogonal to every column; degree n − 1 goes through all n points (zero training error); training error never rises with the degree; the expected test error is U-shaped; over 400 data sets the average training and test errors match their expected values within 4 SE. Regression guard (D8): defaults, degree 3: training error 0.0515, test error 0.1231.

### 4.10 Galton board for the home page (L1; written at briefing, D105, revised 18 Dec 2026)

**Model.** A ball meets `ROWS = 14` rows of pegs and goes right with probability p at each, independently, so its column K (the number of rights, 0 to 14) is Binomial(14, p): P(K = k) = C(14, k) p^k (1 − p)^(14 − k), mean 14p, variance 14p(1 − p). The whole path (14 draws, right when `rng.next() < p`) is drawn when the ball is released, with the tilt p at that moment, which the ball keeps. The tilt runs from `P_MIN = 0.3` (pointer at the left edge) to `P_MAX = 0.7` (right edge), 0.5 when the pointer is away.

**Cycle.** Balls are released at `SPAWN_PER_SECOND = 24` until `N_CYCLE = 241` are out, or until some column has `CAPACITY = 69` balls committed to it (3 a row, 23 rows; releases stop, so no column ever overflows). When the last ball lands the pile is held `HOLD_SECONDS = 2.5`, drains through the floor in `DRAIN_SECONDS = 0.9`, and the next cycle starts empty. N_CYCLE = ⌊0.8 × 69 / 0.229034⌋ = 241: the tallest expected column over the tilt range, max P(K = k) = 0.22903 at p = 0.3 (k = 4), fills 80% of a column. The expected pile shown is the sum over this cycle's landed balls of P(K = k) at each ball's own p.

**Reference values** (exact, Python `math.comb`; never from our own output):

| k | C(14, k) (p = 0.5: divide by 16384) | Binomial(14, 0.3) |
|---|---|---|
| 0 | 1 | 0.00678223072848999 |
| 1 | 14 | 0.04069338437094 |
| 2 | 91 | 0.11336014217619 |
| 3 | 364 | 0.19433167230204 |
| 4 | 1001 | 0.22903375664169 |
| 5 | 2002 | 0.19631464855002 |
| 6 | 3003 | 0.12620227406787 |
| 7 | 3432 | 0.06181335872712 |
| 8 | 3003 | 0.02318000952267 |
| 9 | 2002 | 0.00662285986362 |
| 10 | 1001 | 0.00141918425649 |
| 11 | 364 | 0.00022117157244 |
| 12 | 91 | 0.00002369695419 |
| 13 | 14 | 0.00000156243654 |
| 14 | 1 | 0.00000004782969 |

Binomial(14, 0.7) is the 0.3 column read from the bottom. **Tests (bands fixed before running, D7):** 20,000 landings at p = 0.5 and at p = 0.3, every column within 4 standard errors √(n p_k (1 − p_k)) of n p_k, and the mean column within 4 √(14p(1 − p)/n) of 14p; p = 1 and p = 0 send every ball to column 14 and 0; the expected pile equals the sum of P(K = k) at each landed ball's p to 1e-9; no ball is lost and no column holds more than 69.

**Motion.** A ball drops from the funnel to peg row 0 in 0.3 s, then hops one row every `HOP_SECONDS = 0.085` s: x eases half a peg toward its side, y rises 0.14 units off the peg and falls one row (0.55 units), so each hop is a short arc; at the start of hop i it rests on peg row i. Below the last row it falls under gravity 40 units/s² from one row per hop into its slot. At 60 frames a second no frame moves a ball more than 0.45 units. Every step is clamped to `MAX_DT = 0.05` s. The tilt follows its target with time constant `TILT_SECONDS = 0.3`.

---

## 5. Which model for which step

Principle: use Opus where a mistake is silent (wrong statistics that still look right), where numerical analysis is involved, or where a failure needs real diagnosis. Use a cheaper model for standard UI work, config, and anything the check catches loudly.

| Job | Model | Steps and notes |
|---|---|---|
| Write briefs (a batch at a time), including the complete test file for MATH steps | Opus 5.5 | Every step |
| Execute a step | Opus 5.5 | A0, A2.5, A3.5, B2 (design records, reducer invariants) |
| Execute a step | Sonnet 5.5 | All other steps, MATH steps included (D24): A1-A9 except the above, B1, B3, B4 draft, B5, C1-C6, D1, D2, E1, E2, E2b, E2c, E2d, E3, F1-I7, J1-J3, L1-L4, M1-M3, M2b, M2c, M2d, N1-N3, P1-P2, R1-R2, S1-S4, T1-T6, U1-U3, V1-V10 |
| Review before approval (`step-reviewer`) | Opus 5.5 for MATH steps (L1 included) and the explainer fact-checks (B4, C5, G3, G6, H3, H6, I3, I6, T5); Sonnet 5.5 otherwise | |
| Approve, commit, push (`/done`) | Sonnet 5.5 | |
| Fix a failed check | Sonnet 5.5 first, then one Opus 5.5 diagnosis | |
| Supervise `/auto` | Sonnet 5.5 (start `/auto` in a Sonnet session) | |
| Quick status (`/next`) | Haiku 5.5 | No step executes on Haiku: briefs name Sonnet or Opus only |

This table is the single source for model routing. `CLAUDE.md`, `docs/steps/WORKFLOW.md` and `.claude/skills/auto/SKILL.md` point here.

Notes:
- Opus writes **every** brief; the table says who **executes** it.
- Switching model mid-step is not necessary: pick per step in the table.
- A step whose Sonnet fix still fails goes to Opus for diagnosis; if that fails too, the loop stops for you.

Brief batches (Opus writes one batch, Sonnet builds it, then back to Opus):

| Batch | Steps | Why grouped |
|---|---|---|
| 1 | A1, A2, A2.5, A3, A3.5 | Tooling, deploy, design documents and tokens (briefs written 12 Dec 2026) |
| 2 | A4.1 to A4.6 | All the math core, one set of tests |
| 3 | A5 to A9 | Layout, registry, controls, figures, content: shared components |
| 4 | B1 to B5 | Confidence interval tool |
| 5 | C1 to C6 | CLT tool |
| 6 | D1, D2 | Content pages (briefs written 14 Dec 2026) |
| 7 | E1, E2 | Home page and launch (briefs written 14 Dec 2026) |
| 8 | F1, F2, G1 to G7 | Foundations, distribution explorer and power: all lean on the F1 library (section 4.4, 4.5) |
| 9 | H1 to H7 | Monte Carlo and MCMC: simulation tools, one sampling story (section 4.6, 4.7) |
| 10 | I1 to I7 | Gradient descent and bias-variance: optimisation and fitting (section 4.8, 4.9) |
| 11 | E2c, J1 to J3 | Launch: the user's gate answers, then hardening (404, audit, smoke script); briefs written 17 Dec 2026 |
| 12 | E2d | The user's photo and the J2-02 title, approved together (brief written 17 Dec 2026) |
| 13 | L1 to L4 | Home page redesign: hero model, home page, nav and footer, review (briefs written 18 Dec 2026) |
| 14 | M1 to M3 | Personal site split: new repo, its Vercel project, then redirects here (briefs written 19 Dec 2026, after the phase L merge and the user's go, D111) |
| 15 | M2b, M2c | Personal site redesign from the user's feedback after M2, before M3 (briefs written 20 Dec 2026, D112) |
| 16 | M2d | Personal site light layout from the user's feedback after M2c, before M3 (brief written 21 Dec 2026, D113) |
| 17 | N1 to N3 | Personal site courses, link-preview image and sunset-to-night backdrop, guard tests in both repos, publish on the user's yes (briefs written 22 Dec 2026, D114) |
| 18 | P1, P2 | Personal site in Google search: sitemap, robots, canonical link, structured data, Search Console (briefs written 24 Dec 2026, D115) |
| 19 | R1, R2 | Personal site sky: night edge without the scroll lag, a moon from 70% of the scroll, publish on the user's yes (briefs written 26 Dec 2026, D116) |
| 20 | S1 to S4 | Dark foundation, ending with the user's look (briefs written 27 Dec 2026, D118, D119) |
| 21 | T1 to T6 | Confidence intervals from your own data, on the look the user approved; ends with the user's look (briefs written 29 Dec 2026, D123) |
| 22 | U1 to U3 | Home page cards |
| 23 | V1 to V10 | The other seven tools |

---

## 6. Out of scope for v1

(Dark mode was on this list; since D118 the site is dark only.)

Papers section, hypothesis test tool, gradient descent and Plotly, URL-shared state, analytics, custom domain, Web Workers, canvas rendering (only if a tool stutters), Playwright tests, accounts or any backend.

---

## 7. Decisions log

Format: ID, decision, why. Update as we go.

| ID | Decision | Why |
|---|---|---|
| D1 | Static site, no database in v1 | From ARCHITECTURE_PLAN |
| D2 | Phosphor icons, Plotly only for 3D and lazy loaded, Vercel Hobby for now (non-commercial) | From ARCHITECTURE_PLAN |
| D3 | (Superseded by D24 under the autopilot.) Statistical formulas hand-written and tested. You write the implementation in MATH steps; I write tests and review | Your brief: you want to understand and write the math. (Proposed here; confirm in Q5) |
| D4 | FPC: σ-form `√((N−n)/(N−1))` when σ is known, s-form `√(1−n/N)` when s is used | Each is the correct variance for its case; see 4.1.4 |
| D5 | Finite-population mode builds a fixed stored population from a seeded source; the "truth" is that population's own mean | The honest definition of what is being captured when N is finite |
| D6 | Sampling without replacement costs O(n) per sample (no copying the population) | Needed to run thousands of samples at N up to 100,000 |
| D7 | Simulation test thresholds derived from theory (binomial SE bands) and written before the code. Never widened to pass | Keeps tests meaningful |
| D8 | Golden values from our own output are labelled "regression guard" | They prove stability, not correctness |
| D9 | (Approval per step superseded by D25: an independent reviewer approves.) Day-based targets dropped; order kept | Your brief asks for approval per step |
| D10 | Added to the architecture: `lib/stats/descriptive.ts`, `sampling.ts`, `sources.ts`, `simulate-ci.ts`, `clt.ts`; `lib/figures/`; `lib/design/contrast.ts`; `NumberField` control; dev preview pages under `/dev` | Needed by the steps above. `/dev` pages are removed or excluded from the sitemap before E2 |
| D11 | Pin Node to an LTS via `.nvmrc` and `engines` | Local Node is v25 (non-LTS); Vercel runs LTS |
| D12 | Interval types offered: z (σ known), t, and "z with s" shown as a deliberate error demo | Teaches the common error by showing its coverage |
| D13 | Text-safe red needed: Missed `#CF3F2A` is 4.32:1 on Paper | Fails 4.5:1; resolved in A3 |
| D14 | Control outlines use Graphite, not Hairline | Hairline is 1.2:1, below the 3:1 UI-boundary minimum |
| D15 | Skills installed in the project: impeccable, web-design-guidelines, ui-ux-pro-max, design-system, ui-styling, brand. Spare copies (plus taste-skill, design, slides, banner-design) in `~/Documents/skills` | Your choice, 12 Dec. Project-level so they load only in this repo |
| D16 | Minimalist UI and Anthropic frontend-design (named in DESIGN_PLAN.md) are not used. taste-skill is not installed in the project | Minimalist UI was not supplied; taste-skill targets marketing sites (photos, shaders, one section per screen) and adds a Stop hook. DESIGN_PLAN's own rules already carry what we wanted from Minimalist UI |
| D17 | Opus writes a brief per step in `docs/steps/`; Sonnet builds from it; briefs written in batches just before use | Your model plan; batches avoid stale briefs |
| D18 | Added steps A2.5 (Impeccable `shape`, `init` → PRODUCT.md) and A3.5 (`document` → DESIGN.md), and in A1 a GitHub Actions check | Both were in DESIGN_PLAN or needed for safe deploys but missing from the step list. `init` cannot write DESIGN.md; `document` needs real tokens |
| D19 | Node 26 (Active LTS, Vercel default) through fnm; `.nvmrc` `26`, `engines.node` `26.x` | Q12 yes, 12 Dec 2026. Checked against nodejs.org and Vercel docs the same day |
| D20 | Project commands `/go` (Sonnet), `/go-opus` (Opus), `/fix` (Sonnet), `/done` (Sonnet), `/next` (Haiku). No step IDs typed: order comes from section 2, state from `docs/steps/STATUS.md`, rules from `docs/steps/WORKFLOW.md`. Wrong command refuses and names the right one | Your role is to review and give feedback; removes the chance of skipping, repeating or approving the wrong step |
| D21 | Text-safe red `missedText #C23B27` (4.81:1 on Paper) for missed-related text; `missed #CF3F2A` stays for marks on the white figure panel | Resolves finding #4 (D13) without changing the figure colour |
| D22 | Q2 (you click through Vercel) and Q14 (commit to `main` per step in phase A) adopted as defaults | Your recommendation-accepting answer of 12 Dec; change any time |
| D23 | `/dev/tokens` jitter demo: comparison readout uses Newsreader with proportional digits; the random number always has five digits; check 6 expects 1 tabular width | IBM Plex Sans ships tabular digits only (measured in A3), so live numbers in Plex never jitter, and a Plex comparison could not show the difference. 13 Dec 2026 |
| D24 | MATH steps (A4.x, B1, C1, C2): Opus writes the complete test file into the brief from section 4; Sonnet writes the implementation; an Opus reviewer recomputes reference values before approval. Replaces section 0 rule 5 and answers Q5 with option (b) | Your instruction of 14 Dec 2026 to automate A0 to A9 without being asked: options (a) and (c) need you to write code and would stop the loop. The tests and tolerances are unchanged. Say so any time and the math steps go back to you writing the code |
| D25 | Autopilot `/auto` runs brief, build, review, fix and approve without asking. Open questions with a recommendation take it and are logged here; the loop stops only for what only you can do. Supervisor on Sonnet; Opus only for briefs, diagnosis and MATH review | Your instruction of 14 Dec 2026: functional site as soon as possible, plan documents as the guide, lower usage |
| D26 | Q3: hand-build controls, no shadcn/ui. Q9: phone controls strip keeps n, level and Play visible, the rest in a collapsible "Assumptions" panel | Recommendations adopted under D25 |
| D27 | `typecheck` runs `next typegen` before `tsc` | CI failed on every push since A1: a clean checkout has no generated route types (`LayoutProps`). Reproduced and fixed 14 Dec 2026 |
| D28 | RNG: sfc32 (PractRand), seeded a=0, b=seed, c=0, counter=1, first 12 outputs discarded; `next()` = u32/2^32; `nextInt(k)` by rejection (no modulo bias); `normal(rng)` by Box-Muller, cosine branch, 2 uniforms per draw, no cached spare | Small, well-known, 128-bit state, passes PractRand; stateless normal draws keep runs reproducible. Chosen at A4.1 briefing under D25, 14 Dec 2026 |
| D29 | Normal: erfc by series (\|x\| < 1.5, 25 terms) and continued fraction (50 terms) as in CPython 3.2-3.12 `mathmodule.c`; Phi(x) = erfc(-x/sqrt 2)/2; quantile by Wichura AS241 (PPND16), no refinement | About 1e-15 relative accuracy including tails; AS241 is the standard quantile (R, CPython). Answers the 4.1.3 CHOICE |
| D30 | t: ln Gamma by Lanczos (g=7, n=9); I_x(a,b) by continued fraction (A&S 26.5.8), modified Lentz (Numerical Recipes 6.4), EPS 1e-15; tCdf from P(T>t) = I_x(df/2, 1/2)/2; tQuantile by doubling bracket then bisection to adjacent doubles | Standard methods; bisection cannot diverge for small df or extreme p. Answers the 4.1.3 CHOICE |
| D31 | Section 4.2.4 "z with s" coverage values use the unrounded z = 1.959963984540054; the printed 1.959964 is a display rounding | Checked with R: the rounded z gives values about 2e-9 off, failing the 1e-8 tests |
| D32 | Sampling without replacement: Floyd's algorithm, O(n) with a Set. `makePopulation(draw, N, seed)` takes a caller-supplied draw function | Meets D6; leaves distribution choices to B1 and C1 |
| D33 | `meanInterval` API: `level` a fraction in (0,1); `method` 'z' (sigma), 't' or 'z-with-s' (s); `N` defaults to Infinity, `replace` false, `fpc` true (false demonstrates the error); FPC form per D4; invalid input throws RangeError | Fixes the API before B1 and B3; `fpc: false` needed for the 4.2.4 FPC-off tests |
| D34 | Q4 adopted: no Papers nav item until Papers exists. Nav is site name, Lab, Projects, About; About added because PRODUCT.md's hiring readers look for About and the resume | A link to an empty page looks unfinished (Q4 recommendation, under D25) |
| D35 | SiteNav and Footer are server components with no `usePathname`/`aria-current`; footer reads "Made by [PLACEHOLDER]." | Avoids a client path hook in the root layout under cacheComponents; maker's name not supplied (Q10). Revisit in E2 |
| D36 | ToolLayout adds no headings to its lower slots (prose, callouts, math, try-this); the content brings its own. Assumptions row collapses below 768px only (`md`) | Explainer MDX has its own headings; stops duplicate headings |
| D37 | Registry entries load tools lazily (`load: () => import('./<slug>')`); `/lab/[slug]` uses `generateStaticParams` plus `notFound()` with no `dynamicParams`; unknown slugs may return status 200 with noindex (soft 404 fixed in J1, D99) | cacheComponents forbids `dynamicParams` and streams the shell first (Next docs); lazy loading keeps the registry importable in Vitest |
| D38 | `lib/site.ts` `SITE_URL = https://stats-playground-woad.vercel.app` drives sitemap and robots; robots disallows `/dev/` | Q11 default until a domain is chosen |
| D39 | Controls use native elements: range input, radio fieldset, `type="text" inputMode="numeric"`; `NumberField` validation in tested `lib/controls/parseInteger.ts`; invalid entry shows text plus icon and never calls onChange | Native keyboard behaviour and accessibility; `type="number"` accepts `e`, `.` and wheel changes |
| D40 | `usePlayback`: one rAF loop driven by a pure tested reducer, ticks capped at 100 ms, optional step limit; reduced motion makes Play jump to the limit (or one second of steps when there is no limit); `reducedMotion` override for the dev page | PROJECT A7 asks for a tested reducer; built-in browser cannot emulate the OS reduced-motion setting |
| D41 | Figures: SVG with no viewBox, x positions in percent, y in px, fixed height, non-scaling strokes; missed = 3px stroke plus two end caps, captured = 1.5px; newest interval at the top | Text stays 14px at 375px, no layout shift, misses readable in greyscale |
| D42 | `binCounts`: bins are [left, right) and the last is closed; values outside the edges throw (callers build edges with `equalWidthEdges`) | Keeps "counts sum to input length" true and edge handling explicit |
| D43 | Math in MDX via `<MathBlock>`/`<InlineMath>` (`katex.renderToString` on the server, `throwOnError`); no remark-math/rehype-katex. Links in prose are underlined ink, not Control blue | rehype-katex 7.0.1 pins katex ^0.16 (two copies); Turbopack needs serialisable plugin options; blue is reserved for controls |
| D44 | Nav and footer link only to pages that exist (Lab now; Projects and About added by steps D2 and D1). Dev pages under `/dev` stay public with `noindex` and a robots `Disallow` until E2 removes or excludes them (D10); `/lab/placeholder` stays in the sitemap until B3 replaces it | Audit of 14 Dec 2026: `/projects` and `/about` returned 404 from every page |
| D45 | No d3: `scaleLinear`, `niceTicks` and `binCounts` are hand-written in `lib/figures/` and tested (A8) | Three small pure functions; avoids a dependency. Was implicit in the A8 brief, logged after the 14 Dec audit |
| D46 | From phase B, each phase is built on its own branch (`phase-b`, `phase-c`, ...). Steps are approved, committed and pushed to that branch; Vercel builds a preview for it. After the phase's last step the loop stops and gives you the preview URL; it merges into `main` (which deploys production) only when you say so | Q14, your answer of 14 Dec 2026: review the tool on a preview before it goes live |
| D47 | CI simulation seeding: interval i of a run uses its own generator `createRng(intervalSeed(seed, i))`, `intervalSeed = fmix32(seed ^ imul(i + 1, 0x9e3779b1))` (MurmurHash3 finaliser); a finite population is built from `populationSeed(seed) = fmix32(seed ^ 0x5bd1e995)`, so it never shares a stream with the sampling | Runs are reproducible from the seed, independent of batching (+1 x 1000 = +1000), and the B2 reducer stays pure even though React Strict Mode calls reducers twice. Decided at batch 4 briefing, 14 Dec 2026 |
| D48 | CI population shapes (4.2.2): normal, skewed (40 + exponential with mean 10) and uniform (50 +- 10 sqrt 3), all with mean 50 and SD 10; the z interval's sigma is 10, or the stored population's divisor-N SD. B1 also provides the readout theory: `coverageBand` (literal 1.96, 4.2.5), `c4`, `expectedWidth` (exact for z and for normal, N infinite; labelled an approximation otherwise), `zWithSCoverage` | One scale for every shape keeps the axis readable and the numbers comparable; "theory beside simulation" (PRODUCT.md) needs these values in tested `lib/stats`, not in the UI |
| D49 | Q7 adopted: the population is infinite by default; switching to finite starts at N = 1,000. Q8 adopted: confidence level is one of four presets, 80, 90, 95, 99% | Recommendations taken under D25 |
| D50 | B2 model: `tools/confidence-intervals/model.ts` with settings `{ shape, popMode, N, n, level, method, replace, fpc, seed }`, defaults normal, infinite, n 30, 95%, t, without replacement, FPC on, seed 12345; an accepted change clears the run, a rejected value keeps it and shows a message; lowering N (or switching to finite or without replacement) below n sets n = N with a notice; n = N without replacement with the FPC is "the whole population" (no intervals drawn); last 100 intervals kept, all counted; fixed figure range truth +- (expected half-width + 3 SE) | Implements 4.2.2 and the B2 checks; messages and names fixed in the brief so B3 has nothing to decide |
| D51 | B3 UI: `tools/confidence-intervals/index.tsx` (server, renders the MDX explainer so KaTeX stays server-side) plus `CiTool.tsx` (client), one file more than section 3 lists; the whole explainer goes in the `prose` slot; n and N are typed `NumberField`s (A7); any setting change pauses playback; the verdict is the single `role="status"` region, silent while playing (ui-ux-pro-max lookup "Contextual Live Badge Updates": one atomic status message, not every number a live region); readouts in a fixed grid so updates never shift layout. Placeholder retired (D44): registry entry replaced by `confidence-intervals` (status live), `tools/placeholder/` removed, its explainer moved to the new tool until B4, `/dev/content` import and the registry test line updated, `/lab/placeholder` leaves the sitemap | Keeps KaTeX out of the client bundle (Lighthouse in B5); checked by a scratch build and browser run at briefing |
| D52 | B4 explainer text written in full in the brief with a 21-row claims table (each number with its section 4 row or an R recomputation); nine misreading pairs in 4.2.6 order; three try-this prompts that each change one control (level, n, interval type) | Sonnet makes no wording decision; the Opus reviewer fact-checks row by row. You can still edit any wording with `/fix` |
| D53 | B5 review: Impeccable critique as a delegated read-only run, then audit, then the bundled web interface guidelines; a finding is fixed only if it breaks a written rule (WCAG 2.2 AA, DESIGN.md, DESIGN_PLAN principles, CLAUDE.md, the guidelines, a B3/B4 check) and the fix is local to the tool's files and components; Lighthouse via `npx --yes lighthouse@13.8.0` against `next start`, mobile profile, thresholds unchanged (95 / 90); "deploy" means the Vercel status `Vercel – stats-playground` is success for the pushed `phase-b` head. No merge to `main` (D46) | Replaces the "merge to main" in section 3 B5; makes the review runnable without asking you; Lighthouse is pinned and not added to package.json |
| D54 | B4 explainer wording corrected after the Opus fact-check (findings 1-4), no number changed: the 0.834 sentence in "The math" says a new sample's mean lands inside the first sample's 95% interval in about 83.4% of repeated pairs of samples; "the z interval with σ known" has fixed width; Pair 2 names "a normal population with mean 50 and σ = 10" (D48) for 30.4 to 69.6; "95 of every 100 intervals" becomes "95% of intervals ... in the long run". Brief text, claims rows 2, 5, 16, 17 and SHA-256 updated to match | For a realised interval the chance is Φ(1.96 − d) − Φ(−1.96 − d), d = (x̄₁ − μ)/(σ/√n), so 0.834 is only the long-run rate over pairs; the other three removed an unstated assumption or a reading of an exact count. Corrected under D25 Pair 3 was reframed the same way: both 83.4% and 16.6% are stated as long-run rates over repeated pairs of samples. |
| D55 | Q6 adopted under D25: v1 CLT sources are uniform(0, 1), exponential(1), Bernoulli(0.1) and lognormal(0, 1); no Cauchy, no bimodal (Cauchy stays a possible later "when it fails" source). C1 API: `lib/stats/sources.ts` exports `SourceId`, `SOURCE_IDS`, `BERNOULLI_P`, `bernoulli(p)`, `SOURCES`, each source with `draw`, moments, `support`, `discrete`, `cdf`; exponential by inversion `-log(1 - u)`, lognormal `exp(normal(rng))` (D28), Bernoulli `u < p` | Recommendation taken; the CDF lets the tool draw an infinite population exactly; a fixed generator order makes every later number reproducible. Decided at batch 5 briefing, 14 Dec 2026 |
| D56 | C2 API replaces the section 3 sketch `sampleMeans(source, n, k, rng, { N, replace })`: `CltSource` (distribution, or a stored finite population with its own divisor-N moments, D5), `makeCltSource(id, N, seed)` using `populationSeed`, `meanAt`/`sampleMeans(source, n, replace, seed, start, k)` where mean i uses `createRng(intervalSeed(seed, i))` (D47 reused), `meanTheory` (SD with the finite population correction without replacement; skewness γ/√n and excess kurtosis κ/n only for independent draws, else null), `skewness`/`excessKurtosis` (divisor n, NaN when constant), `ksDistance`, `ksDistanceToNormal`, `ksCritical(m) = 1.358/√m` | One seeding rule for the site; the C3 reducer stays pure and runs do not depend on batching; the γ/√n formula is for independent draws only, so it is not shown where it does not apply |
| D57 | C3 model `tools/central-limit-theorem/model.ts`: settings `{ source, popMode, N, n, replace, seed }`, defaults exponential, infinite (N 1,000 when finite, D49), n 5, without replacement, seed 12345; the D50 reducer rules; the 4.3.3 "number of samples 100 to 10,000" setting is replaced by add-more controls (Add 1, Add 1,000, Play at 100 per tick) and a cap of 10,000 means per run (`MAX_MEANS`); n = N without replacement is allowed and shown as "the whole population"; each panel has its own fixed axis, centre ± 4 spreads clipped to the support, 40 bins, Bernoulli binned on its lattice; the infinite population is drawn as exact bin probabilities | Same pattern as the confidence interval tool; building the histogram up shows the noise shrinking (4.3.5 #7); fixed axes mean adding samples never moves the picture |
| D58 | C4 UI: `index.tsx` (server) plus `CltTool.tsx` (client) as in D51; the local checkbox of `CiTool.tsx` moves to `components/controls/Checkbox.tsx` (shared); `Histogram` gets an optional `total` prop (density over all values, including those beyond the axis) and rounds SVG coordinates to 0.01 (a hydration mismatch at about 1e-14 was seen at briefing; web guidelines "Hydration Safety"); ui-ux-pro-max lookups: "histogram distribution with reference curve overlay" (accessible fallback: statistics table plus summary → readout grid plus verdict) and "streaming data chart" (buffer the last values, keyboard pause → 10,000 cap and auto-pause); the 4.3.3 browser check "N = 10, n = 4: SD 1.173 not 1.436" is for the population {1, ..., 10}, but the tool draws its population from the source, so C4 checks the same correction on the seeded exponential population (0.361 vs 0.442, factor √(6/9)) | Keeps one checkbox for both tools; makes the exact top panel correct when mass lies beyond the axis; the enumeration value itself is tested in C2 |
| D59 | C5 explainer text written in full in the brief with a 21-row claims table (section 4 rows and R 4.5.3 recomputations); seven misreading pairs in 4.3.5 order; three try-this prompts (n = 1, Lognormal, n = 30 ten times); every probability statement is a long-run rate (D54) | Sonnet makes no wording decision; the Opus reviewer fact-checks row by row. You can still edit any wording with `/fix` |
| D60 | C6 review is D53 applied to the phase C files, with one change: Lighthouse is a user check (`unverified`, command given in the brief), because downloading `lighthouse@13.8.0` through `npx` was not approved for this batch; the `Could not validate "instant"` dev-overlay message predates phase C (seen on `/lab/confidence-intervals` too) and is outside C6's scope; readout `toFixed` formatting is not changed (as in B5). No merge to `main` (D46) | Keeps the review runnable without asking you; nothing is downloaded without your approval |
| D61 | Q15 does not block phase D: every personal fact (name, bio, courses, reading list, project summaries and links, resume, LinkedIn, GitHub, email) ships as the literal `[PLACEHOLDER]` plus a few words on what goes there, in typed files under `content/`, until you supply it. Nothing about you is invented or guessed (not from git config, the GitHub remote or the Vercel URL) | Your instruction of 14 Dec 2026: "use placeholder text for the sections and start building" |
| D62 | Phase D content shape: `content/placeholder.ts` (`PLACEHOLDER`, `containsPlaceholder`); `content/about.ts` (`name`, `intro[]`, `reading[]`, `studied[]`, `links` resume/LinkedIn/GitHub/email; a link that is `[PLACEHOLDER]` renders as text, never a dead anchor); `content/projects.ts` is created in step D1, not D2, because About's "What I'm building" lists the `building` projects from it (one list, written once), and reuses the Lab's `ToolStatus` and labels; `aboutLaunchReady`/`projectsLaunchReady` flags with a test that fails if a flagged file still has `[PLACEHOLDER]` (the E2 gate); the footer's "Made by" reads `about.name`; nav order Lab, Projects, About (D34), each link and sitemap entry added by the step that ships the page (D44); About is one `prose-read` column (62ch) with sans ruled rows, Projects uses the Lab's index layout; no phase D review step (section 2 lists none), phone and keyboard checks are in the D1 and D2 "Done when". Brand skill lookups: `voice-framework.md` "Voice vs. Tone" and "Voice Testing", `consistency-checklist.md` "Language", `messaging-framework.md` "Proof Points" | Decided at batch 6 briefing (D1, D2 only; E1, E2 briefs come later), 14 Dec 2026; checked by a scratch build, tests and browser run, then removed |
| D63 | E1 home: the figure is the confidence interval tool's model with its defaults (D50, seed 12345) through `ciReducer`, `IntervalStack` (rowHeight 4, 100 rows, 472px fixed) and `usePlayback` (20 per second, limit 100: five seconds, then it stops; WCAG 2.2.2); it starts on mount, reading `matchMedia` directly because the hook holds the server value during hydration; reduced motion shows the 100 intervals at once; one Pause/Play button (Control Blue), Play after a finished run uses the next seed; the count is the single status region, silent while playing (D51 rule). Page order per DESIGN.md "Layout": figure, h1 "Stats Playground" (h2 size on phones, display from `sm`), promise "Interactive statistics tools: change a number, watch the picture respond, then read what you saw.", "Open the lab" as a DESIGN.md Button (not blue: it navigates), h2 "Tools" with a flat `RuledList` of the registry, then `about.homeLine` (new `[PLACEHOLDER]` field, Q15) with a link to About. Reduced motion is checked by patching `matchMedia` and navigating client-side (D40: the built-in browser cannot emulate it); a headless Chrome helper over the DevTools protocol (installed Chrome, nothing downloaded) is the fallback when the built-in browser cannot open a tab. ui-ux-pro-max lookups: "Reduced Motion", "Excessive Motion", "Auto-Rotating Content Controls", chart "Real-Time Streaming" a11y fallback | Decided at batch 7 briefing, 14 Dec 2026; checked by a scratch build and headless Chrome at 375 and 1280, with and without reduced motion (93 of 100 captured for seed 12345, 95 for 12346), then removed |
| D64 | E2 launch build: share images with `next/og` `ImageResponse` (bundled with next 16.5.1, no dependency, its default font) from `lib/og/shareImage.tsx`: one for every page (`app/opengraph-image.tsx`) and one per tool (`app/lab/[slug]/opengraph-image.tsx`, `generateStaticParams`), an honest interval motif; root `metadataBase` from `SITE_URL`, `openGraph` siteName/type/locale and Twitter `summary_large_image`, no per-page `openGraph` (Next fills og:title and description from each page's metadata, measured); `app/icon.svg` and `app/apple-icon.tsx` replace create-next-app's `favicon.ico`; `/dev` pages kept for development but `notFound()` in production builds (closes D10/D44; robots Disallow kept); `app/not-found.tsx` "Page not found" with links Home and Lab; `/lab/<unknown>` unchanged (D37) | Uses only what Next provides; checked by a scratch production build (`next start`: `/dev/*` 404, images 200 PNG 1200 x 630 and 180 x 180, every page 375px wide without scroll), then removed |
| D65 | E2 ends in two parts: the builder's B-checks are reviewed, committed and pushed as usual, but E2 is not ticked; STATUS goes to `waiting-for-input` listing U1 content (Q15 and the launch-ready flags), U2 Lighthouse (user-run command, download not approved), U3 domain (Q11), U4 Q16, U5 Q17, U6 real-phone look and the merge to `main` (D46). Q16 and Q17 answers that ask for a change become a separate step briefed by Opus, never part of E2. E2 is ticked when all six are done | Lets `/auto` stop cleanly at the end of the plan on exactly what only the user can do; a deliberate exception to WORKFLOW "Approving" step 4 for this one step |
| D66 | Q16 answered (15 Dec 2026, user: "the colour contrast to be such that we can view the charts"): histogram bars use a new solid token Bar `#848D94` (3.38:1 on Surface, 3.06:1 on Paper, Ink curve on it 5.24:1) instead of Graphite at 25% (1.42:1) | Meets WCAG 1.4.11 3:1 for graphical objects while staying a neutral grey under the Ink curve; a solid token, not an opacity, so the contrast does not depend on the ground |
| D67 | Q17 answered (15 Dec 2026; the user floated a 10-15% grow and left the call to us): hover is colour only, no scale or movement. Control Blue fills go to Control Hover `#2449C4` (white text 7.43:1); Surface buttons and unselected segmented options take a Paper fill and an Ink border; the number field border goes to Ink; the Assumptions toggle underlines. 150 ms colour transition under `motion-safe` only; disabled controls do not react | A grow shifts neighbours, blurs text and reads as playful; DESIGN.md is flat and calm and PROJECT.md Q17's recommendation was a border or ink shift with no motion. Tailwind 4 `hover:` already applies only on devices that hover |
| D68 | New tools chosen by the user (15 Dec 2026) from 15 proposed: distribution explorer, power and sample size, Monte Carlo, MCMC, gradient descent, bias-variance and overfitting. Built as phases F (shared maths and figures), G, H, I on branch `phase-f`, merged to `main` per phase on the user's word (D46) | The user's selection; grouping keeps each batch on one kind of maths |
| D69 | No new dependency for phases F-I: figures stay hand-built (D3-style pure scale functions, React SVG, canvas for more than a few hundred marks). Gradient descent is a 2D contour map, not a 3D surface; Plotly is not added. A brief that needs a dependency stops for the user | Keeps the textbook look and bundle size; contours read more precisely than a rotated 3D surface |
| D70 | MCMC is presented as the advanced form of Monte Carlo: the Monte Carlo explainer ends by pointing to it, the MCMC page opens from "what if you cannot draw from the distribution directly?", and the registry lists them side by side | The user's framing (15 Dec 2026) |
| D71 | E2 (launch gate) moves to the end of section 2 so `/auto` can run phases F-I while the user gathers About content, the photo, the domain and Lighthouse. The live site keeps updating per merged phase | E2 waits only on the user; it would otherwise block the loop |
| D72 | Test standard for phases F-I (the user asked for thorough tests and sanity checks), on top of D24: (1) reference values from R, never from our own output; (2) identities: every pdf integrates to 1 and every pmf sums to 1 numerically, cdf is non-decreasing from 0 to 1, quantile(cdf(x)) = x and cdf(quantile(p)) = p over a grid, moments match closed forms; (3) known limits: power equals alpha at zero effect, Monte Carlo error shrinks like 1/sqrt(n) over seeds, an MH chain targeting a normal reproduces its mean and variance within bands derived from effective sample size, gradient descent reaches the analytic least-squares solution, a degree-n polynomial through n+1 points has zero training error; (4) seeded simulations with tolerances set from theory before running, never widened; (5) edge cases: parameters at their limits, Cauchy moments undefined, learning rates that diverge | Makes each tool provably right, not only plausible |
| D73 | F1 API: one `Distribution` object per family (`kind`, `support`, `pdf`, `cdf`, `quantile`, `mean`, `variance`; `NaN` for an undefined moment, `Infinity` for an infinite one), appended to `distributions.ts` as part 3 without changing parts 1-2; P(a, x) and Q(a, x) computed directly; inverses of P and I_x by bisection to adjacent doubles; discrete quantile = smallest k with cdf(k) ≥ p | One shape for every family keeps G1 and later tools generic; bisection is exact and monotone and fast enough at tool sizes |
| D74 | F2 figures: `CurveFigure` (lines or stems, fills Bar / hatch / dots, markers, keyboard-and-pointer handles in Control Blue, 180 ms ease-out tween only when axis and point count are unchanged, none under reduced motion), `CanvasPoints` (canvas under an SVG axis, colours from `palette`, incremental drawing), `ContourPlot` (marching squares); pure helpers in `lib/figures` with tests; dev page `/dev/curves` | Three fills that differ by pattern keep colour from being the only signal; tweening only a reshaping avoids animating meaningless jumps |
| D75 | Distribution explorer: eleven families with the ranges, defaults and fixed axes in G1; interval ends snap to the family's step; regions X ≤ b, a ≤ X ≤ b, X ≥ a; discrete events include both ends; y-axis top from the peak between the 0.5% and 99.5% points; notices when the central interval is clipped by the axis | Fixed axes make a parameter change read as a change of shape; the 0.5-99.5% peak stops an infinite density at 0 from flattening the rest |
| D76 | Explorer UI at `/lab/distribution-explorer`, category Distributions, title "What do the parameters of a distribution do to its shape?"; family chosen with a new shared native `Select`; t drawn over a dashed standard normal; moment notes for Cauchy, t (ν ≤ 2) and F (d₂ ≤ 4) | A native select is accessible on every device with no dependency; the normal overlay is the comparison the t family exists for |
| D77 | Explorer explainer: the text and claims table in `docs/steps/G3.md` (six misreadings) | D52 pattern |
| D78 | Power maths: noncentral t by the AS 243 series, power with both rejection tails (`strict = TRUE`), n by exact search to 100,000; tool ranges d 0 to 1.5, n 5 to 200, α 0.01/0.05/0.10, target 80/90/95%; simulation check 20,000 tests within 4 SE | Matches R's `power.t.test` to 1e-9; the ranges cover common effect sizes while keeping the figure fast |
| D79 | Power UI at `/lab/power-and-sample-size`, new registry category `testing` ("Hypothesis testing"), title "How many observations does a study need?"; α hatched, power solid Bar, β dotted, with a worded key; power-against-n panel with the target line and the needed n | The three regions differ by pattern, not only tone; the second panel answers the sample-size question directly |
| D80 | Power explainer: the text and claims table in `docs/steps/G6.md` (six misreadings) | D52 pattern |
| D81 | G7 reviews both phase G tools in one pass (D53 rules, as C6), F2's unused `CanvasPoints` and `ContourPlot` deferred to the first tool that uses them; Lighthouse stays a user check (D60); after G7 the loop stops for the merge decision (D46) | One review for one phase; components are reviewed where they are first seen |
| D82 | Monte Carlo maths and model (H1, section 4.6): four targets (π by a quarter circle, x², sin πx, the normal curve on ±3), hit-or-miss estimate with SE = c/√n and a normal-approximation 95% band; dart i seeded by `intervalSeed(seed, i)` (D47); runs to 100,000 darts, the board keeps 20,000; Play batches 1 then a tenth of the power of ten | The darts are the estimator, so the picture and the number agree; the cap keeps memory and drawing bounded while reaching 1/√n over five decades |
| D83 | Monte Carlo UI at `/lab/monte-carlo`, new registry category `simulation` ("Simulation"), title "How can random darts measure an area?"; board on `CanvasPoints` (hits Ink dots, misses Graphite rings: shape as well as tone); running estimate with its dashed 95% funnel on log n; error and SE on log-log axes; `CurveFigure` gains optional `yMin`, `yTicks`, `yFormat` (line curves only; default 0 keeps every existing figure unchanged) | The two panels show unbiasedness and the 1/√n rate directly; the CurveFigure change is the smallest one that allows axes not starting at 0 |
| D84 | Monte Carlo explainer: the text and claims table in `docs/steps/H3.md` (six misreadings, closing "The advanced version: MCMC" section); the sentence linking to `/lab/mcmc` is added in H6, once that page exists | D52 pattern; D70 framing without a dead link in between |
| D85 | MCMC maths and model (H4, section 4.7): three normalised 2D targets, random-walk Metropolis-Hastings with one proposal width (0.05 to 3, default 1), start (−3, 3), step i seeded by `intervalSeed(seed, i − 1)`; at most 10,000 steps; readouts over every point from the start; acceptance at stationarity checked against an exact integral | One width is the lesson; the off-target start makes burn-in visible; exact acceptance rates give a test that does not depend on our own output |
| D86 | MCMC UI at `/lab/mcmc`, category `simulation`, title "How do you sample from a distribution you cannot draw from directly?" (D70); `ContourPlot` with visited points, the last 25 moves, a ring at the current point and a cross at a rejected proposal (shape, not tone); two trace panels with dashed running means (using D83's `yMin`); Ink and Graphite only | Points, path and rejections are told apart by mark shape; traces show burn-in and sticking |
| D87 | MCMC explainer: the text and claims table in `docs/steps/H6.md` (six misreadings); H6 also adds the link sentence to the Monte Carlo explainer | D52 pattern; completes D70 |
| D88 | H7 reviews both phase H tools in one pass (D53 rules, as G7), including `CanvasPoints` and `ContourPlot` (deferred by D81 to their first use); Lighthouse stays a user check (D60); after H7 the loop stops for the merge decision (D46) | One review for one phase |
| D89 | Gradient descent maths and model (I1, section 4.8): three surfaces (the least-squares bowl of a line through five points, Rosenbrock, a saddle started 0.001 off its ridge), gradient descent, PyTorch-form momentum (β 0.9) and Adam with one shared learning rate from the 1-2-5 ladder 0.0001 to 1 (default per surface); a run diverges when the loss is not finite or a coordinate exceeds 1,000, and its path ends there; 2,000 steps, "reached" within 0.01 of the minimum; deterministic, so the model caches the three paths and the state is only the settings and the step shown. Phase I is built on branch `phase-i` (cut from `main` after the phase H merge), D46 otherwise unchanged | The bowl ties gradient descent to least squares; the valley and the saddle show the two classic failures; one rate makes the race a fair comparison. Decided at batch 10 briefing, 16 Dec 2026 |
| D90 | Gradient descent UI at `/lab/gradient-descent`, new registry category `fitting` ("Fitting models"), title "How does gradient descent find the bottom of a loss?"; `ContourPlot` with the three paths told apart by line style and end marker (solid and dot, dashed and square, dotted and triangle), a ring at the start and a plus at the minimum; loss above the minimum on a log scale against the step; Add 1 step and Add 100 steps. Two shared changes: `PlaybackBar` gains an optional `unit` (default "sample", so every existing label is unchanged) and `CurveFigure` a `dotted` line style | Three paths on one map need three non-colour signals; the step buttons must name what they add |
| D91 | Gradient descent explainer: the text and claims table in `docs/steps/I3.md` (six misreadings) | D52 pattern |
| D92 | Bias-variance maths and model (I4, section 4.9): `lib/stats/polyfit.ts` (Householder QR, leverage, Gauss-Legendre); sin 2πx at fixed points, n 10/20/40, noise SD 0.1/0.3/0.5, degree 0 to 9; exact bias², variance and expected errors beside estimates from 100 seeded data sets (D47); test error exact by quadrature | Fixed design makes every part of the decomposition exact and testable; QR avoids squaring the condition number |
| D93 | Bias-variance UI at `/lab/bias-variance`, category `fitting`, title "Why does a model that fits its data perfectly predict badly?"; fit panel (points, dashed truth, solid fit, 20 faint fits, dotted average of 100) and error-by-degree panel on a log scale (solid test, dotted training, dashed expected test); degree slider, noise and points as segmented controls, seed and "New data" in Assumptions | The two panels show overfitting from both sides: the curve itself and the U-shaped error |
| D94 | Bias-variance explainer: the text and claims table in `docs/steps/I6.md` (six misreadings and a section "The same mistake in a backtest": 20 unrelated no-edge rules on one year of daily data, best expected backtest Sharpe ratio 1.87) | D52 pattern; the backtest example from section 2 (I6) |
| D95 | I7 reviews both phase I tools in one pass (D53 rules, as H7), including the `PlaybackBar` and `CurveFigure` changes; Lighthouse stays a user check (D60); after I7 the loop stops for the merge decision (D46) | One review for one phase |
| D96 | About gets a placeholder portrait (E2b): `public/portrait.svg` (Surface panel, Hairline head and shoulders, "Photo to come" in Graphite), 192 x 240 under the h1 via `next/image` (`loading="eager"`, no config change), one typed field `about.portrait: { src, alt }` written on one line, plus a content test that the file exists and alt is non-empty. The image is a visual placeholder shipped while `aboutLaunchReady` stays true (its alt does not use `[PLACEHOLDER]`); the user swaps in `public/portrait.jpg` (4:5, at least 800 x 1000) and edits that line. No other code launch gap found at briefing | User request, 16 Dec 2026; DESIGN_PLAN allows a real photo later; checked by a scratch build, a scratch JPEG swap and a browser run at 375px and desktop, then removed |
| D97 | Launch gate answers (user, 17 Dec 2026), recorded by E2c: U1 content supplied (both launch-ready flags true); U2 Lighthouse 13.8.0 mobile on a local `next start` build of `main` at 32e81b1, performance and accessibility 1.00 on all 12 pages, single runs, plus E2c's run on the live URL; U3 keep `stats-playground-woad.vercel.app`, the user buys a domain later and attaches it in the Vercel dashboard, then step K1 (not briefed) changes `SITE_URL`; U4 = D66, U5 = D67; the merge to `main` is done (32e81b1). E2 is ticked only after U6 (the user's real-phone look), with commit `E2: launch gate passed`; E2c ends by setting STATUS to `waiting-for-input` on E2. While E2 waits, its line is not rebuilt (its build part is done, D65) | Records what only the user could answer; keeps E2's tick tied to the one item still open. A live performance score below 0.90 is re-run twice and judged by the median, a rule fixed before the run (network noise), not a widened threshold |
| D98 | Phase J ("launch hardening": J1-J3) runs on `phase-e2c`, the branch its briefs and E2c are on, not a new `phase-j` from `main` (which would lack the briefs); merged to `main` only on the user's word (D46). Order E2c, J1, J2, J3 kept: production on Vercel already answers 404 for unknown `/lab/<slug>` (measured at briefing: `/lab/nope`, `/lab/zzq1768`, `/lab/a/b` 404), so J2 and J3 do not need J1 deployed | One branch for the remaining launch work; the soft 404 exists only under a local `next start` |
| D99 | J1: `export const ensureStatic = 'navigation'` in `app/lab/[slug]/page.tsx` makes an unknown slug render fully before the response starts, so `notFound()` answers 404 on the first request under `next start` (measured: before, first request 200 and the next 404; after, 404 every time; tool pages, route table and sitemap unchanged). `dynamicParams` is not allowed with Cache Components (Next 16.5.1 docs). Rejected: a `proxy.ts` rewrite (also measured 404) because it runs on every `/lab/*` request and needs a second slug list. `next dev` then logs an `InvariantError ... static shell` line for unknown slugs (dev only). No test asserted the old status; no test changes. Partly supersedes D37 | The smallest change that the Next docs name for this case ("wait for complete static output") |
| D100 | J2 launch audit: all 13 pages (12 sitemap pages and the 404) on a `next start` build in the built-in browser, at 375px and desktop: scroll width, one h1, nav and footer links, target sizes, console errors, `[PLACEHOLDER]`, screenshots; a keyboard pass to the footer on every page; motion (home stops by itself, reduced-motion end state, no tool moves on its own); each tool's default numbers from its own brief; `impeccable detect` per page, no critique or audit playbooks (done per phase). Fixes under D53's rules; content text, tokens, tests and models are out of bounds | First pass over the whole site together after E2b, E3 and J1; production build avoids dev-only overlay errors |
| D101 | J3: `scripts/smoke.sh [base-url] [sitemap-host]` (bash 3.2, curl and grep only; both default to the production URL) checks every sitemap page for 200, `<title>`, meta description and `og:image` on the host, every sitemap URL on the host, robots `Sitemap:`, `/resume.pdf` and `/portrait.svg` 200, `/lab/no-such-tool` and `/no-such-page` 404; exits 1 on any failure. `npm run smoke` added (`"smoke": "bash scripts/smoke.sh"`); not part of `npm run check` or CI (it needs a live site). Measured at briefing: production 18 of 18; a wrong host or path fails; a local build fails only the tool 404 without J1 and passes with it | A launch and domain-switch (K1) gate in seconds, with no dependency |
| D102 | E2d: the About portrait becomes the user's own graduation photo (supplied in chat and chosen by the user, 17 Dec 2026): `public/portrait.jpg`, made with macOS `sips` only (no download, no dependency) from a scratch copy of the source: JPEG, crop x 290-770, y 305-905 of the 1086 x 1448 original (4:5, face centred, top edge below the backdrop's "WATERLOO" line, face about 35% of the height so it reads at 192 x 240), resized to 800 x 1000, 121,502 bytes, SHA-256 158667fd..., no GPS or camera metadata (Exif block holds the pixel size only). `about.portrait` becomes `{ src: '/portrait.jpg', alt: 'Dhruv Tantia' }`; `aboutLaunchReady` stays true; `content/content.test.ts` unchanged (its pattern accepts .jpg). `public/portrait.svg` is kept because `scripts/smoke.sh` checks it (D101). E2d runs while E2 waits for U6, as J1-J3 did: the supervisor sets STATUS to E2d for the build and back to E2 `waiting-for-input` (U6) after `/done`; the photo reaches the production URL only when `phase-e2c` is merged to `main` (D46) | User request, 17 Dec 2026 (D96 prepared the one-line swap); crop chosen by eye at full size and at 192 x 240 on a scratch build, browser-checked at 375px and desktop |
| D103 | E2d fixes J2-02: `generateMetadata` in `app/lab/[slug]/page.tsx` returns `{ title: 'Page not found' }` for an unknown slug (the template makes it "Page not found · Stats Playground", as `/nope`); J1's `ensureStatic = 'navigation'` and the 404 status unchanged. Measured: under J1 the unknown-slug 404 is served as an error shell with no HTML `<title>` (before and after), the title comes from the React payload, so the brief checks it in the payload and with `document.title`, not with a `<title>` grep | User's choice, 17 Dec 2026 (J2 left it to the user) |
| D104 | Plan change of 18 Dec 2026 (user): redesign the home page, then split the personal site out. Phase L (home page) and phase M (personal site), lettered L and M because step K1 is the domain step (D97). Phase L runs on `phase-l`, cut from `main` at ecd731b, and merges to `main` only on the user's word (D46). The user's decisions: footer "Created by Dhruv Tantia" linking to the personal site, `[PLACEHOLDER]` until they give the URL; the personal site is a new repo and a new Vercel project, neither created until they say so; `/lab` stays the topic-grouped index and the home page gets a directory of the eight tools; the hero canvas is flat (no glow, shadow or gradient), has a visible pause button, pauses off screen and in a hidden tab, is still under reduced motion, uses a seeded generator and no new dependency, never lets the text block clicks or scrolling, and works on touch; About and Projects are copied out first and removed (then redirected) only after the personal site is live; hero, directory, nav and footer first, the split after. Their original prompt was taken as a guide: "glowing" particles became flat dots (their decision), and "cards" became ruled rows (D107) | The user's instruction; phase L does not depend on the personal site, so it can ship first |
| D105 | Hero model (L1, section 4.10; revised 18 Dec 2026 after the user's feedback, D110): a Galton board, 14 peg rows, columns 0-14 = Binomial(14, p); each ball's path drawn at release with the tilt of that moment (14 `rng.next()` calls from one `createRng(12345)` stream, D28) and kept, so the expected pile is the sum of the landed balls' probabilities (theory beside simulation, PRODUCT.md); 24 balls a second; balls stack 3 a row in walled columns of 69; a cycle is 241 balls (or fewer if a column is committed full, so nothing overflows), held 2.5 s, drained 0.9 s; positions are pure functions of a ball's age (entry drop, a short arc per peg, a gravity fall into its slot); `stepBoard` mutates in place; steps clamped to 0.05 s. MATH step under D24: the brief's test file is copied byte for byte | A Galton board samples a distribution in front of you, so the hero teaches as well as decorates; the binomial gives exact reference values. Prototyped at briefing: 24 tests pass; a model that ignores p after the second peg fails 3 of them |
| D106 | Hero UI (L2; revised 18 Dec 2026, D110): client `components/home/Hero.tsx` wraps the server-rendered text; a canvas covers the section (`pointer-events: none`, `aria-hidden`); the board is fitted into a slot (right column from 768px, text 5 : board 6; under the text on phones) at one scale, resting on the slot's floor. Drawn flat on the Paper ground: Graphite funnel, pegs, floor and resting balls, Hairline column walls, Ink falling balls, one 1.5px Ink line (Catmull-Rom through the columns) for the expected pile; the pile and line drop through the floor when draining. On load the board starts 6 s into its first cycle, so a pile is already forming. Pointer listeners on the section with `touch-action: pan-y` (links work, vertical scrolling works, a horizontal drag tilts). A bottom bar holds the readout "Right at each peg: 50%" (tabular, updated each frame without React renders) and the Surface button, visible label "Pause"/"Play" plus "animation" from 640px, accessible name "Pause animation"/"Play animation". One requestAnimationFrame chain runs only while playing, on screen (`IntersectionObserver`) and in a visible tab. Reduced motion: one full held pile at p = 0.5, still, and Play. Section `calc(100svh − 45px)` tall, clamped to 30-48rem. `HomeFigure` deleted; DESIGN.md "Overview" and "Layout" updated. Copy: h1 "Stats Playground"; "An interactive playground for statistics and probability. Change a number, watch the picture respond, then read what you saw."; "Open the lab", "See every tool" (to `#tools`); caption "Each ball bounces left or right off 14 rows of pegs, and the pile becomes a binomial distribution. Move across the board, or drag on a phone, to tilt it." | Checked at briefing on a scratch production build in the built-in browser at 1280 x 800 and 375 x 667 (button bottom 287px, board 380-595px, bar 611-655px, no horizontal scroll), with the still pile under patched reduced motion. The first version (12 rows, dots sliding peg to peg, a pile that faded) was rejected by the user as poor quality (D110). WCAG 2.2.2: the pause button, plus the off-screen and hidden-tab pauses |
| D107 | Tool directory (L2): `ToolEntry` gains `name` (short, sentence case, no "?") and `blurb` (one sentence ending in ".", at most 64 characters), tested in `lib/registry.test.ts`; `components/home/ToolDirectory.tsx` lists every tool in registry order as ruled rows (name, blurb, arrow), two columns from 768px, one on phones, under the heading "Tools" at `#tools`, with a line pointing to the lab for the topic grouping. The prompt's "cards" are not used: DESIGN.md "Lists" and "Don't" forbid a grid of identical cards; two columns of ruled rows give the multi-column layout without them | Keeps the closed design rules while giving the quick directory the user asked for; `/lab` is unchanged |
| D108 | Nav and footer (L3): the main nav lists Lab only; the footer reads "Created by Dhruv Tantia", the name linking to `MAKER.url` in `lib/site.ts` (one line, `[PLACEHOLDER]` until Q18; while it is the placeholder the name is plain text, never a dead link, D62), tested in `lib/site.test.ts`; the footer keeps Lab, Projects and About links until M3, so About, the portrait and the resume stay reachable until the personal site is live. `about.homeLine` is no longer shown (kept in `content/about.ts` for the personal site) | "Remove personal navigation from the main flow" without orphaning pages that are still live |
| D109 | Phase M (briefed after phase L merges): M1 makes the personal site in a new repo, only on the user's word; M2 a new Vercel project for it, only on the user's word, and records its production URL; M3, only once that URL answers 200 and the user agrees, sets `MAKER.url`, deletes `/about` and `/projects` (and `content/about.ts`, `content/projects.ts`, `public/portrait.*`, `public/resume.pdf` if nothing else uses them), adds permanent redirects in `next.config.ts`, and updates the sitemap, `scripts/smoke.sh`, tests and PRODUCT.md. Content and stack per D110 | The user's rule: copy out first, remove only after the personal site is live, then redirect |
| D110 | The user's feedback of 18 Dec 2026. (1) Hero: the first Galton board "looks so basic" and its falling effect is poor; remake it. Done at briefing (D105, D106 revised): real stacking columns, arcs off each peg, a funnel, fill-hold-drain cycles, the expected curve on the pile, a tilt readout; still flat, as the user's own rules require. (2) Personal site: a simpler stack than this site (no tools, no MDX or KaTeX); its content is About, Projects (done and in progress), Papers, Reading and interests, Courses, Resume, LinkedIn, GitHub and a Spotify profile link; it should be interactive in a light way, not a 3D room; the user has ideas to share at M1 briefing. Personal facts and links not yet supplied (Spotify URL, papers) ship as `[PLACEHOLDER]` (D61) | The user's words; stack and interaction design are decided at M1 briefing with the user's ideas |
| D111 | Phase M briefing (19 Dec 2026), from the user's answers to Q19: go for phase M; repo `dhruvtantia/personal-site` (local `~/Documents/personal-site`, created empty by the user on GitHub, pushed by M1's `/done`); stack Next.js 16.5.1 with this site's tokens and fonts, exact versions, no MDX, KaTeX or icon library; interaction: expandable project cards (a single column of bordered panels, each a native `<details>`, never a grid, DESIGN.md) and a static, flat "now playing style" Spotify card (four still bars, "Listening", "Spotify profile"; hidden while the URL is `[PLACEHOLDER]`, the user's choice for now); Papers appear only when `content/papers.ts` has entries. One page with anchors; no sitemap, robots or share image there. Content copied from `content/about.ts` and `content/projects.ts` with only the edits M1 lists ("this site" to "Stats Playground", `lede` from `homeLine`, statuses Done and In progress, Stats Playground added first as done). M1's 25 files are stored in `docs/steps/M1-files/` with a `.txt` ending (so this repo's lint, types and tests skip them) plus `SHA256SUMS`; M3's edits in `docs/steps/M3-files/M3.patch` with `<PERSONAL_URL>`. M2: the user creates the Vercel project and gives the URL (Q18). M3: asks the user before removing anything, then 308 redirects of `/about`, `/projects` (to `#projects`) and `/resume.pdf` from `MAKER.url`, footer always linked, portrait and resume files removed, smoke script 17 checks. `.claude/launch.json` gains `personal` (`next start -p 3011` in the new folder) for M1's browser checks | Measured at briefing: the M1 prototype passed check (18 tests), build and browser checks at desktop and 375 px; the M3 patch on a scratch copy passed check (1134 tests), build and smoke 17 of 17 with a stand-in URL; the first footer draft failed `tsc` and was fixed |
| D112 | Personal site redesign, the user's feedback of 20 Dec 2026 after M2 (`/go-opus`), as steps M2b (build) and M2c (review, live check) before M3. (1) Links: GitHub, LinkedIn and email open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`, a screen-reader note "(opens in a new tab)"); the resume downloads as `Dhruv-Tantia-resume.pdf` ("(downloads a PDF)"); decided for every link in one place, `lib/links.ts`: all `https://` and `mailto:` links open in a new tab (project, reading and Spotify links too, for consistency), section links stay on the page. (2) Everything left-aligned from the top: the About text starts under its heading at the top of the right column, the portrait beside it aligned to the top (`items-start`), never the old bottom-aligned, centred-column look. (3) Palette, personal site only, the user's choice "Dark page" at briefing: page `#0F172A` (navy), main text `#F4F4F4` (the user's light gray), cards `#1E293B`, cyan `#22D3EE` for links, the primary button and the current section, hover `#67E8F9`; the user's cool gray `#64748B` is used for button borders only, because as text it is 3.75:1 on the navy (and 4.33:1 on `#F4F4F4`), under WCAG AA's 4.5:1; secondary text is `#94A3B8` (6.96:1); dividers `#334155`; nothing is black; `lib/palette.test.ts` checks every text pair (all at least 4.5:1, borders at least 3:1) and that `app/globals.css` matches. Cyan on `#F4F4F4` is 1.64:1, so no light surfaces carry cyan. (4) Courses: the degree, then specific courses by code and name (slots for STAT 442, STAT 443, advanced regression and logistic regression, each `[PLACEHOLDER]` until the user looks them up; a slot shows only when both are filled, D62), then the existing course areas. (5) Layout, the user's choice "Sticky left column" at briefing, after samarthnarang.com (the sticky column and section nav that marks the current section) and yasern.ca (raised cards): from 1024 px a sticky left column with the name, lede, buttons and a vertical section nav (About, Projects, Papers when there are papers, Courses, Reading, Links; `aria-current="location"`, cyan, a line that grows), the sections on the right; below 1024 px the same content then a row of section links stuck to the top of the window, which scrolls itself to keep the current link in view. Buttons: the resume is the one filled cyan button with navy text and a download icon; LinkedIn, GitHub and email are outlined in `#64748B`, turn cyan on hover, with an arrow or envelope icon (inline SVG, no icon library). Plex Mono (through `next/font/google`, no new dependency) for the section nav, statuses and course codes; sentence case everywhere (no uppercase labels, no emoji, unlike the references). Reduced motion: smooth scrolling only under `prefers-reduced-motion: no-preference`; the nav's colour and width changes are switched off by the existing reduced-motion rule; the phone bar jumps instead of gliding. A skip link was added (L4 F2's gap, on this site). The last section is at least 70% of the window tall from 1024 px so every section can be marked. The 25 files are in `docs/steps/M2b-files/`, reproduced on a fresh copy of the personal site's `main` (47a8dc1) | The user's five points; the palette mapping and the layout were the two choices left open, and the user picked both at briefing. Measured at briefing on a scratch copy: check 6 files 45 tests, build 3 routes, no `PLACEHOLDER` in the page, 9 `target="_blank"`, 2 resume downloads; at 1440 x 900 each section marked in turn and the column stays at the top; at 375 x 812 no horizontal scroll, every link at least 44 px tall, the bar stuck at the top and the current chip in view. A first draft marked Links when Reading was scrolled to (the page bottomed out) and left the phone bar scrolled sideways at the top of the page; both fixed in the stored files |
| D113 | Personal site light layout, the user's feedback of 21 Dec 2026 ("the dark redesign looks worse"), as step M2d before M3; replaces D112's palette, layout and buttons. One centred 45rem column of white rounded cards on `#F4F4F4`, in the style of yasern.ca; round photo, one filled Resume button, LinkedIn, GitHub and email as icons; a slim section menu fixed beside the column from 1024 px, a sticky row below that. Navy `#0F172A` text; `#64748B` on cards only (4.76:1 there, 4.33:1 on the page); cyan `#22D3EE` only as the current-section bar and text selection (1.81:1 on white, never text). No monospace type. Reading adds the Berkshire Hathaway and Amazon shareholder letters and three hidden `[PLACEHOLDER]` slots. Kept from D112: link behaviour, resume download, Courses slots, left alignment, reduced motion. The user judges the look locally before `/done` puts it live. | The user's words; the dark version passed every check and still missed on looks, so this one was prototyped and viewed at desktop and phone sizes first, and the user sees it before it is live |
| D114 | Phase N, the user's request of 22 Dec 2026. (1) Personal site courses: the user's 16 courses in four areas (Statistics, Finance and risk, Accounting and tax, Mathematics); the broad rows regression, probability and portfolio risk and the empty slots go; the degree and CFA Program rows stay; STAT 442 left out. (2) A link-preview image drawn from the site's own content. (3) Guard tests: here, no tool imports another and shared code imports no tool; there, `/resume.pdf` and `#projects` must exist because this site redirects to them. (4) Backdrop: a sunset that a night sky covers from the top-left corner to the bottom-right behind a round edge; the share of the window covered equals the share of the page scrolled (solved from the circle's area, tested). Headings move into the cards and no text sits on the sky; the stars drift with a mouse; nothing moves on its own; reduced motion shows a still sunset. D113's text colours and cards stay; its light gray page remains only on the 404 page. (5) Both repos work on `phase-n`; the live personal site changes only in N3, after the user's yes. | The user's words, which replace the bottom-left start in the same message; "do not touch the live site until I approve." Prototyped first because D112 passed every check and still looked worse to the user |
| D115 | Phase P, the user's request of 24 Dec 2026: "add Google search setup to the personal site". Replaces D111's "no sitemap, robots" there. (1) `lib/site.ts` holds the live address, used by `robots.txt` (allow all), a one-entry sitemap and the canonical link; to be changed there if a domain is bought. (2) One `ProfilePage` block of structured data, built from `content/about.ts`, email left out. (3) Search Console by "URL prefix" and "HTML tag", because a "Domain" property needs DNS records and vercel.app is not ours; the code is `[PLACEHOLDER]`, with no tag written, until the user gives it. (4) `/resume.pdf` gets `X-Robots-Tag: noindex`, because it shows a phone number; links and downloads are unaffected. The user can reverse this. (5) No analytics. Phase letter O skipped: it reads as zero and is the Opus key. | The user's words; Google's ProfilePage and ownership-verification pages read at briefing; prototyped on a clone, 57 tests pass |
| D116 | Phase R, the user's request of 26 Dec 2026: "fix the lag of the night edge when scrolling, and add a cosmic moon at the top left that appears at about 70% of the scroll". Changes how D114's sky is drawn, not how it looks. (1) The night and its edge are one canvas; the night and star pictures are drawn once per window size, and a frame only copies them and draws the edge's ring, instead of repainting a full-window `clip-path` and gradient. (2) A violet cratered moon, lit from the sun's side, comes in between 65% and 75% of the scroll, beside the cards and above the menu. (3) Under 1024 px wide or 600 px tall only its glow shows, as with the sun. (4) Reduced motion: still sunset, no moon. (5) Live only in R2, after the user's yes. Phase letter Q skipped: it is used for questions. | The user's words. Measured before and after on a clone: longest stall about halved, painting about five times less, GPU time about halved on a slowed processor (`docs/steps/R1.md`). N2's own check had passed, so the user also compares old and new in their own browser before `/done` |
| D117 | Replaces D116 (1); the look stays the same. Nothing is drawn while scrolling: the night, each star layer and the edge at about 18 radii are painted once per window size, and a frame only sets transforms and opacity. A large round clip is scaled to the night's radius and its contents scaled back, so the stars stay still. Live as `ce9d8cb` on the user's yes (26 Dec 2026). | The user found the scroll less smooth after `3127aa2` went live, which redrew a full-window canvas every frame. Desktop graphics-process time per 6 s scroll fell from 0.54 s to about 0.3 s. Chrome's Energy Saver (20% battery or less) holds every page to 30 frames a second, whatever the site does |
| D118 | Dark only, no light theme and no switch (the user, 27 Dec 2026: "dark only"). Replaces the light paper palette of DESIGN_PLAN and D21, D66. Token names stay (Paper is the page ground, Ink is text), so no component changes for the theme alone. Ground `#0E1216`, panel `#161C22`, text `#E6EAED` (15.5:1 on the ground). Text on a filled control is the dark panel colour (6.59:1), not white. Three tokens added to the tested palette: `raised` (hover), `bar`, `controlHover`. Control borders move from Graphite to Bar (4.2:1 on the ground, 3.8:1 on the panel; 3:1 needed). `missed` on the ground now passes 4.5:1, so that old test is replaced; `missedText` stays as the text role. The contrast reference values were recomputed outside the project's code; no threshold changed | The user's words. Captured and missed are 1.13:1 against each other, so missed marks stay heavier with end caps |
| D119 | Tool pages: controls in a 21rem column on the left from 1024 px, figure and numbers on the right; page width 72rem to 80rem; figure panel radius 12 px (was square); the promise line in Plex Sans. A `Readouts` component gives each page one or two headline numbers. Order on a phone is unchanged | On the confidence interval page the figure started 806 px down in a 768 px window; it now starts at 198 px on a 1440 x 900 window. Prototyped and viewed first, because the user rejected an earlier dark page that had passed every check (D113) |
| D120 | "Your data" mode on the confidence interval page, not a separate tool (section 3, T1-T6; 4.2.7). Shows values, interval and a confidence curve on one axis. No true-mean line and no captured or missed colours, because with real data nobody knows. A mean only; proportions later | The user's request of 27 Dec 2026. statisticsfundamentals.com's visualizer is the baseline for what to calculate (summary, SE, critical t, margin, optional reference value, worked steps); it does not show the values against the interval and puts its figure far down the page |
| D121 | Home page: a grid of cards with one small graphic each. Replaces "never a card grid" (DESIGN_PLAN, D107) and "motion only answers input, except the hero", which now also allows one short run when a card first comes on screen on a touch device. No uppercase labels, no shadow, no graphic behind text | The user's request: numiqo.com/lab for the home page and its cards only, not for the tools. Ideas only; no copy, graphics or code taken |
| D122 | Order: S, then T, U, V, W. S changes the theme of every page at once, so the live site is never half dark, and each phase can go live by itself on the user's word (D46). New tools come last. The distribution explorer already covers 11 families; its gaps are V3 and V4, not a new tool | The data mode is the user's first request, but building it on an unapproved look would mean building it twice |
| D123 | Phase T details. Code and tests are stored as one patch per step with a SHA-256, MATH test files included (byte for byte, as D24 asks). The level is a whole percent from 1 to 99 on a draggable line, with presets 80, 90, 95 and 99. The axis stays still while the level changes. Text that cannot be read keeps the last sample on screen, marked. "Repeat this study" keeps the simulation's own 50 and 10 population and only moves the displayed scale. The newest sample gets its own wider axis above the stack, whose rows go from 5 px to 4 px. Data mode has its own explainer | Built and tested in a copy before briefing: the simulation's results are unchanged at seed 12345. On the stack's axis, single values would run far off both sides. One moving axis would hide that the interval, not the data, changes with the level |
| D124 | Vitest's time limit per test goes from the default 5 s to 30 s (`testTimeout` in `vitest.config.mts`), applied in T1. It guards against a hung test; no tolerance, band or reference value changes | The user's request, 29 Dec 2026. Three tests make 600,000 or more assertions each and went over 5 s in the full parallel run, even on a quiet machine; alone they pass in 2 to 3 s. Rewriting them to assert once would edit MATH test files (D24). Measured with the new limit: slowest 9.5 s |

Recorded values to fill in during build: Vercel production URL, Node version chosen, library versions, RNG algorithm, normal/t implementation method.

**Recorded in A1 (12 Dec 2026):** Node v26.15.0 (`.nvmrc` 26, `engines.node` 26.x); next 16.5.1; react 19.3.1; typescript 5.9.3; tailwindcss 4.3.3 (via @tailwindcss/turbopack 4.3.3); eslint 10.17.0; vitest 5.1.2; @types/node ^26.6.12. Scaffold command: `npx --yes create-next-app@16.5.1 "$SCRATCH/app" --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --disable-git --yes`.

**Recorded in A2 (12 Dec 2026):** production URL https://stats-playground-woad.vercel.app; preview URL seen (for `check/preview`, behind Vercel sign-in) https://stats-playground-kgthx3rgs-tantiadhruv02-9902s-projects.vercel.app; Vercel runtime Node.js 26.x (from `engines.node`, not checked in the dashboard).

**Recorded in A2.5 (13 Dec 2026):** Impeccable engine installed, v0.1.42 (`impeccable-darwin-arm64`, SHA-256 checked against the pinned manifest), stored in `~/.impeccable/`. `PRODUCT.md` written; no `.impeccable/` files in the repo.

**Recorded in A4.1 (14 Dec 2026):** see D28.

**Recorded in A4.3 (14 Dec 2026):** see D29.

**Recorded in A4.4 (14 Dec 2026):** see D30.

**Recorded in A5 (14 Dec 2026):** `@phosphor-icons/react` 2.1.10 (exact).

**Recorded in A6 (14 Dec 2026):** A6: /lab/<unknown> shows the not-found UI with noindex; HTTP 404 under `next dev`, 200 under `next start` (production build), as D37 allows.

**Recorded in A9 (14 Dec 2026):** katex 0.19.1, @next/mdx 16.5.1, @mdx-js/loader 3.1.1, @mdx-js/react 3.1.1, @types/mdx 2.0.14 (all exact). Math in MDX via components, no remark-math/rehype-katex.

**Recorded in B5 (14 Dec 2026):** Lighthouse 13.8.0 mobile on /lab/confidence-intervals: performance [unverified] (pending, run by the user), accessibility [unverified] (pending, run by the user); phase-b preview built for caf4f4b (`Vercel – stats-playground` success: to be confirmed for the B5 head).

**Recorded in C6 (14 Dec 2026):** Lighthouse 13.8.0 mobile on /lab/central-limit-theorem: performance [unverified] (pending, run by the user), accessibility [unverified] (pending, run by the user); phase-c preview built for 9b5513b (`Vercel – stats-playground` status: see the C6 report).

**Recorded in E2 (build part, 14 Dec 2026):** share images, icons, 404 and dev-only `/dev` built; launch gate U1-U6 waiting for the user.

**Recorded in E2b:** placeholder portrait `public/portrait.svg` on `/about` (192 x 240, `about.portrait`); swap to a photo per docs/steps/E2b.md.

**Recorded in G3 (16 Dec 2026):** no values to record (D77 logged). Reviewer verdict PASS. Unverified: browser checks 6-8 (Try this numbers, phone width), builder-reported only. Non-blocking reviewer remark: explainer pair 6 says mean, median and peak coincide 'only for a symmetric distribution with one peak', which is loose for the Cauchy (symmetric, one peak, but no mean); wording could be tightened later.

**Recorded in G7 (16 Dec 2026):** Lighthouse 13.8.0 mobile on /lab/distribution-explorer and /lab/power-and-sample-size: performance and accessibility [unverified] (pending, run by the user); phase-f preview built for 5d15bce (`Vercel – stats-playground` success). Reviewer verdict PASS on re-review. Unverified: browser keyboard, motion and behaviour runs and Vercel status relied on the builder's report.

**Recorded in H7 (16 Dec 2026):** Lighthouse 13.8.0 mobile on /lab/monte-carlo and /lab/mcmc: performance and accessibility [unverified] (pending, run by the user); phase-f preview built for e2d1dd6 (`Vercel – stats-playground` success). Reviewer verdict PASS. Unverified: Lighthouse mobile scores (D60 user check); browser keyboard, motion and behaviour runs and Vercel status relied on the builder's report.

**Recorded in I7 (16 Dec 2026):** Lighthouse 13.8.0 mobile on /lab/gradient-descent and /lab/bias-variance: performance and accessibility [unverified] (pending, run by the user); phase-i preview built for 3714064 (`Vercel – stats-playground` success). Reviewer verdict PASS, no findings. Unverified: Lighthouse mobile scores (D60 user check); browser keyboard, motion and behaviour runs relied on the builder's report.

**Recorded in E2c (17 Dec 2026):** launch gate answers (D97). U1 content: supplied; `aboutLaunchReady` and `projectsLaunchReady` true, no `[PLACEHOLDER]` on any of the 12 sitemap pages in production. U2 Lighthouse 13.8.0 mobile, the user's run on a local `next start` build of `main` at 32e81b1: performance 1.00 and accessibility 1.00 on all 12 pages (/, /lab, the eight tool pages, /about, /projects), single runs. E2c's run on https://stats-playground-woad.vercel.app (mobile, performance/accessibility): / 1.00/1.00, /lab 1.00/1.00, /lab/confidence-intervals 1.00/1.00, /lab/central-limit-theorem 1.00/1.00, /lab/distribution-explorer 1.00/1.00, /lab/power-and-sample-size 1.00/1.00, /lab/monte-carlo 0.97/1.00, /lab/mcmc 0.98/1.00, /lab/gradient-descent 1.00/1.00, /lab/bias-variance 0.99/1.00, /about 1.00/1.00, /projects 1.00/1.00; no noise-rule re-runs needed. U3 domain: keep stats-playground-woad.vercel.app; the user buys a domain later and attaches it in the Vercel dashboard (step K1, not briefed). U4 = D66, U5 = D67. Production smoke: 12 sitemap routes 200 with og:image, /resume.pdf and /portrait.svg 200, /lab/nope and /nope 404. U6 (real-phone look) waiting for the user. U6: the user looked at every page on a real phone on 17 Dec 2026 and approved with /done: fine.

**Recorded in E2 (17 Dec 2026):** launch gate passed: U1-U5 as recorded in E2c, U6 phone look fine; production is main at 356fc47, Ready.

**Recorded in J1 (17 Dec 2026):** `/lab/<unknown>` answers 404 on the first request under `next start` (`ensureStatic = 'navigation'`, D99); production on Vercel already answered 404 before the fix. Reviewer verdict PASS, no findings. Unverified by the reviewer: check 8 (dev-server click-through and the dev log line for `/lab/nope`). Known pre-existing dev message: `Could not validate instant` errors for valid slugs under `next dev`, confirmed by the reviewer to exist on the baseline too.

**Recorded in J2 (17 Dec 2026):** launch audit of 13 pages at 375px and desktop on a production build: 4 findings, 0 fixed (J2-01 to J2-04, each decided in `docs/steps/J2.md`); tool default numbers as in their briefs. Reviewer verdict PASS, no findings. Unverified (the reviewer could not open the browser; these rest on the builder's report): the 375px/desktop matrix, keyboard pass, motion checks and the 26 screenshots. Optional follow-up for the user, not fixed: J2-02, no `<title>` on the 404 for an unknown `/lab/<slug>` (one line in `app/lab/[slug]/page.tsx`: return `{ title: 'Page not found' }` when the tool is undefined).

**Recorded in J3 (17 Dec 2026):** `scripts/smoke.sh` (`npm run smoke`) passes against production, 18 checks; fails as expected with a wrong host or path. Reviewer verdict PASS, no findings; the brief's prose miscounted the FAIL lines for the wrong-path case (measured 4 failed), which does not matter.

**Recorded in E2d (17 Dec 2026):** `/about` shows the maker's photo, `public/portrait.jpg` (800 x 1000, 121,502 bytes, SHA-256 158667fd..., no GPS or camera metadata), cropped from the user's graduation photo at x 290-770, y 305-905; `public/portrait.svg` kept for `scripts/smoke.sh`. J2-02 fixed: `/lab/<unknown>` has the title 'Page not found · Stats Playground' (404 and noindex unchanged). Live on the production URL only after `phase-e2c` is merged to `main` (D46). E2 still waits for U6. Reviewer verdict PASS, no blocking findings; the reviewer did not verify browser checks 6 and 7 or the look of the crop (the backdrop shows 'ALUM' at the top; the user may ask for a different crop via /fix).

**Recorded in L4 (18 Dec 2026):** phase L review (critique, audit, guidelines) on a single context (delegated read-only run, no separate reviewer): 8 findings, 0 fixed, 8 not fixed (decisions in `docs/steps/L4.md`; the one real gap is the missing skip link, F2, site-wide, outside L4's files). Detector clean on source and on `/` at 390 and 1280 widths. Frame loop measured on the dev server with the pane shown: 301 frames in 5 s, longest gap 18 ms, no long task. `phase-l` preview: two Vercel statuses `success` for head 03431a8 (projects `stats-playground` and `stats-playground-gko3`; the second looks like an accidental duplicate project, for the user to check); preview address is on the Vercel dashboard page the status links to. `origin/main` still ecd731b. Lighthouse on `/`: [unverified] (pending, run by the user).

**Recorded in M1 (19 Dec 2026):** personal site repo `https://github.com/dhruvtantia/personal-site` (public, renamed by the user from `peronal-website`, then `peronal-site`, before the build), local `~/Documents/personal-site`, first commit `47a8dc1` on `main`, pushed. Checks: 11 of 11 passed (2 test files, 18 tests; build `/`, `/_not-found`, `/icon.svg`). The preview server landed on port 3012 because a leftover scratch server held 3011 (stopped). Nothing removed from Stats Playground.

**Recorded in M2 (20 Dec 2026):** Personal site production URL: `https://personal-site-omega-six-40.vercel.app` (Q18; Vercel project `personal-site`, imported from `dhruvtantia/personal-site`, deployed by the user in 28 s). The URL was read from the Visit link in the user's screenshot, not typed with `/go`. Checks 1-7 passed (200, same content and file hashes as M1, `/nope` 404, `#projects` scrolls, 375 px no overflow, console clean). The user has feedback that changes the personal site's design (palette, courses, new-tab links, resume download, layout); it goes to `/go-opus` as new steps before M3. The address may change if the user renames the project; M3 reads the URL from this record, so tell `/go-opus` before M3 if it does.

**Recorded in M2b (20 Dec 2026):** personal site redesign commit `6a71043` on `main` of `dhruvtantia/personal-site` (pushed; Vercel deploys it to production at https://personal-site-omega-six-40.vercel.app). Checks: 9 of 9 passed (6 test files, 45 tests; build `/`, `/_not-found`, `/icon.svg`; desktop and 375 px section nav marks every section; links open as D112 says). The Courses slots for STAT 442, STAT 443, advanced regression and logistic regression are still `[PLACEHOLDER]` and hidden until the user fills in their codes and names in `content/about.ts`. Unverified: the live production page (M2c checks it).

**Recorded in M2c (21 Dec 2026):** personal site redesign review and live check. Reviewer: none (approved by the user with /done; review was a single-context, delegated read-only run). 1 finding fixed (`touch-action: manipulation` on links and summaries), 7 not fixed (decisions in `docs/steps/M2c.md`), 1 not a finding. Production checked at `6a71043`; the fix was pushed as `a6423b0` on `main` of `dhruvtantia/personal-site` and was not re-checked on production. Lighthouse on the personal site: [unverified] (pending, run by the user). The user then said the dark redesign looks worse than before and wants a light layout like yasern.ca; that goes to `/go-opus` as a new step before M3.

**Recorded in M2d (22 Dec 2026):** personal site light layout (D113) commit `84b34a4` on `main` of `dhruvtantia/personal-site`, pushed after the user looked at it locally and said it looked right; CI `success`, Vercel `success`. Checks: 8 of 8 passed (6 test files, 42 tests; build `/`, `/_not-found`, `/icon.svg`; the section menu marks every section at 1440 px and 375 px, each link clicked is marked, no link under 44 px, no sideways scroll). Live check at https://personal-site-omega-six-40.vercel.app: 200, `theme-color` `#F4F4F4`, 0 placeholders, 1 `id="projects"`, 10 new-tab links, 2 downloads, the Berkshire row present, `/resume.pdf` SHA-256 `0a03dcf1...8c45`, `/portrait.jpg` 200, `/icon.svg` 200, `/nope` 404. The Amazon letters row has no link yet, and the Courses and extra reading slots are still `[PLACEHOLDER]` (the user fills them). Lighthouse on the personal site: [unverified] (pending, run by the user).

**Recorded in N1 (22 Dec 2026):** personal site `phase-n` commit `0414fe4` (pushed; `main`, the live site, stays at `84b34a4`). Checks: 7 of 7 passed (personal site 7 test files, 44 tests, build `/`, `/_not-found`, `/icon.svg`, `/opengraph-image`; this repo 37 test files, 1144 tests; the guard test failed on a deliberate cross-import and passed after it was removed). The local build warns that the preview image address points to `localhost`; N3 check 3 verifies it on the live site. The brief's `git rev-parse --short` with two commits fails in git; run without `--short`.

**Recorded in N2 (23 Dec 2026):** personal site `phase-n` commit `2e56156` (pushed; `main`, the live site, stays at `84b34a4` and has no backdrop). Preview: https://personal-site-git-phase-n-tantiadhruv02-9902s-projects.vercel.app (Vercel status `success`; asks for a Vercel sign-in, so its content was not fetched by a script). GitHub's deployments list was empty for this commit, so the address is Vercel's branch address, confirmed by a 302 to sign-in where a made-up branch gives 404. Checks: 7 of 7 passed (8 test files, 51 tests; four static routes; browser check 11 of 11 on AC power). Frame times scrolling the whole page: desktop and phone median 16.7 ms, 95% within 16.7 and 16.8 ms. On 18% battery Chrome drew every page, an empty one too, at 30 fps, which failed 3 lines until the charger was connected.

**Recorded in N3 (23 Dec 2026):** published after the user's "Yes, publish both". Personal site `main` fast-forwarded from `84b34a4` to `2e56156` and pushed. Live at https://personal-site-omega-six-40.vercel.app: 200, 1 sky, 4 course groups, 1 `id="projects"`, 0 placeholders; `/resume.pdf` SHA-256 starts `0a03dcf1`; `og:image` on the live address, `200 image/png`; the tools site's `/about`, `/projects` and `/resume.pdf` give 308 to the personal site; browser check 11 of 11. This repo's `phase-n` merged into `main` at approval.

**Recorded in P1 (24 Dec 2026):** personal site `phase-p` commit `e7644bf` (pushed; `main`, the live site, stays at `2e56156`). Checks: 6 of 6 passed (9 test files, 57 tests; routes `/`, `/_not-found`, `/icon.svg`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`; resume `noindex`; page unchanged at 1440 and 375 px).

**Recorded in P2:** personal site commit `87a09e8` published (`main` = `phase-p`; previous live commit `2e56156`). Live checks: 4 of 4 passed, re-run 25 Dec 2026 (four URLs `200`; sitemap and robots correct; verification tag, canonical link and structured data present; home indexable, resume `noindex` and unchanged; link picture `200 image/png`). The user verified ownership (HTML tag method) on 24 Dec 2026 and Search Console reported the sitemap submitted successfully. URL inspection then showed "Discovered - currently not indexed"; "Request indexing" hit Google's daily quota (optional). This repo's `phase-p` was merged into `main` on the user's yes.

**Recorded in R1 (26 Dec 2026):** personal site `phase-r` commit `3127aa2` (pushed; `main`, the live site, stays at `87a09e8`). Checks: 6 of 6 passed (9 test files, 58 tests; six static routes; browser check 15 of 15). Frame times in headless Chrome: desktop 180 frames, median 16.7 ms, 95% within 16.7 ms, longest 17 ms; phone 180 frames, median 16.7 ms, 95% within 16.8 ms, longest 17 ms. The user approved with `/done` and said nothing about the lag, so it is not confirmed gone on their screen.

**Recorded in R2 (27 Dec 2026):** personal site `main` published `3127aa2` (R1's sky), then `ce9d8cb` (D117, nothing drawn while scrolling), each on the user's yes; Vercel `success`. Live checks 1-3 passed (check 3: 16 of 16, run before approval). The user reports the scroll is smooth. This repo's `phase-r` merged into `main`. Unverified: Safari.

**Recorded in S4 (29 Dec 2026):** Q20: the user approved the dark look ("Looks good, wait") and kept the live site unchanged until later phases, so `phase-s` is not merged into `main`; `phase-t` created from it. Checks 1-7 passed; `DESIGN.md` updated by the S4 patch.

---

## 8. Open questions for you

Answers needed before the step shown. Recommendation first.

| # | Question | Needed by | My recommendation |
|---|---|---|---|
| Q1 | ~~Where do the skills come from?~~ Answered: four GitHub repos, installed in A0. | | |
| Q2 | ~~Vercel setup: you click through, or I drive it?~~ Answered: you clicked through (D22, A2). | | |
| Q3 | ~~Use shadcn/ui, or hand-build three controls?~~ Adopted: hand-build (D26). | | |
| Q4 | ~~Papers: stub page in v1, or later?~~ Adopted: later; no Papers nav item until it exists (D34). | | |
| Q5 | ~~Who writes the `lib/stats` code?~~ Adopted under autopilot: (b), Sonnet writes it against Opus's tests, Opus reviews (D24). You can switch back to (a) or (c) any time. | | |
| Q6 | ~~CLT sources for v1: uniform, exponential, Bernoulli, lognormal. Add bimodal and/or Cauchy (the failure case)?~~ Adopted under autopilot: the four sources only, no Cauchy or bimodal in v1 (D55). | | |
| Q7 | ~~Default for population size: infinite or a finite default such as N=1,000?~~ Adopted: infinite default, N = 1,000 when switched to finite (D49). | | |
| Q8 | ~~Is confidence level typed freely (e.g. 92.5%) or only 80/90/95/99?~~ Adopted: four presets in v1 (D49). | | |
| Q9 | ~~Phone layout of the controls strip?~~ Adopted: collapsible "Assumptions" panel (D26). | | |
| Q10 | ~~Name, resume, bio, blurbs: when?~~ Merged into Q15. | | |
| Q11 | ~~Domain name (affects metadata and sitemap base URL)~~ Answered 17 Dec 2026: keep the vercel.app URL for now; the user buys a domain later and attaches it in the Vercel dashboard, then step K1 changes `SITE_URL` (D97). | K1 (not briefed) | |
| Q12 | ~~Install a Node version manager and Node LTS?~~ Answered yes, 12 Dec (D19). | | |
| Q13 | ~~OK to let Impeccable download its engine binary?~~ Answered yes, 13 Dec 2026 (`/go-opus Q13 yes`). | | |
| Q14 | ~~Commit straight to `main`, or a branch per phase with a Vercel preview?~~ Answered 14 Dec 2026: `main` for phase A (D22); a separate branch per phase from phase B (D46). | | |
| Q15 | ~~Content you need to supply~~ Answered: the user supplied it before E2b; both launch-ready flags are true (D97). | | |
| Q16 | ~~Histogram bar fill contrast (C6 review finding F3): the bar fill is lighter than the 3:1 non-text contrast a reader may expect against the paper background. Keep the current fill, or darken it (a token change in `app/globals.css`)?~~ Answered: D66 | E2 launch gate (U4, D65) | Decide after looking at the preview on a real phone. A token change affects both tools, so it needs your word. |
| Q17 | ~~Hover states (C6 review finding F4): controls have focus and active styles but no hover styles. Add a subtle hover state to buttons, segmented options and links, or keep the site hover-free?~~ Answered: D67 | E2 launch gate (U5, D65) | Add a subtle hover (border or ink shift, no motion), as a small token step in phase E. |
| Q18 | The personal site's URL, for the footer link (`MAKER.url`) and the redirects | M3 (until then the footer shows the name as plain text) | Use the new Vercel project's production URL from M2, then a domain if you buy one (as K1) |
| Q19 | ~~The personal site's repo name, stack, interactive parts and Spotify URL~~ Answered 19 Dec 2026: `personal-site`, Next.js with the same tokens, expandable project cards and a Spotify card, Spotify URL a placeholder for now (D111) | | |
| Q20 | ~~Does the dark look work, and may phase S go live?~~ Answered 29 Dec 2026: the look is approved; the live site waits for later phases (asked again in T6) | S4 | |
| Q21 | Is the order of the five new tools right? And what followed "we have to do so f..." in the request of 27 Dec 2026, if it was a deadline or a limit? | Phase W | The order in section 2; nothing before phase W waits for this |
