# M2c. Personal site redesign: review pass and the live check

Executor: Sonnet (`/go`)
Depends on: M2b (ticked; the redesign is pushed to `main` of `dhruvtantia/personal-site`, and Vercel deploys `main` to production). This repo: branch `phase-m`.
User actions during this step: none. Afterwards (any time): look at https://personal-site-omega-six-40.vercel.app on your phone; run Lighthouse yourself if you want scores (D60).
Approvals already given: D53 (how a review runs and which findings are fixed), D60 (Lighthouse is a user check), D112. Pushing fixes to the personal site's `main` at `/done` is covered by D112.

## Goal
Nothing new is built. The redesign gets the review every phase has had: Impeccable `critique` then `audit`, then the web interface guidelines, on the personal site's M2b files; findings that break a written rule are fixed (inside those files), the rest are listed. Then the production site is checked: the deployed page is the M2b commit, and the section nav, links, phone layout, keyboard and reduced-motion rules work there as they did locally. After this step M3 can run.

## Before you start
| Check | Command | Expected |
|---|---|---|
| This repo | `git branch --show-current; git status --short` | `phase-m`; empty |
| M2b done, M2c open | `grep -c '^- \[x\] \*\*M2b\*\*' PROJECT.md; grep -c '^- \[ \] \*\*M2c\*\*' PROJECT.md` | `1`, `1` |
| The URL | `grep -o 'Personal site production URL: `https://[^`]*`' PROJECT.md` | one line; call the URL `URL`: `https://personal-site-omega-six-40.vercel.app` unless the user has renamed the project since |
| Personal site pushed | `cd ~/Documents/personal-site && git status --short && git fetch -q origin && git rev-parse HEAD origin/main && git log -1 --format=%s; cd - >/dev/null` | no status lines; the two hashes equal (call it `HEAD`); the subject starts `Redesign:` |
| Its CI | `gh run list --repo dhruvtantia/personal-site --branch main --limit 1 --json headSha,conclusion` | `headSha` = `HEAD`, `conclusion` `success` (if still running, wait and retry for up to 5 minutes; if it failed, stop and report) |
| Production is that commit | `gh api repos/dhruvtantia/personal-site/commits/$HEAD/status --jq '.statuses[] \| select(.context \| test("Vercel")) \| .state'` | `success` (retry for up to 5 minutes) |
| Checks green | in `~/Documents/personal-site`: `npm run check && rm -rf .next && npm run build` | exit 0; Vitest 6 files, 45 tests |
| Impeccable engine | `ls ~/.impeccable` | exists. If missing, use the skill's "Launcher unavailable" fallback; do not download it |

## Files
- Review scope (read), in `~/Documents/personal-site`: the 25 files of `docs/steps/M2b-files/SHA256SUMS`.
- Modify: only the non-test files among those 25, and only for findings accepted under the rule below. Never a test file, `lib/palette.ts` or the `:root` block of `app/globals.css` (the colours are the user's, D112), `content/*` text (the maker's words), `package.json`.
- Create in this repo: nothing but the report section at the end of this brief. Scratch files go in your scratchpad.
- Must not touch: every other file of both repos. (`/done` still ticks `PROJECT.md` and updates `docs/steps/STATUS.md`.)

## Which findings are fixed (D53, unchanged)
Fix a finding only when **all** hold:
1. It breaks a written rule: WCAG 2.2 AA; `CLAUDE.md` hard rules (no uppercase labels, no emoji, no marketing words, color never the only signal, placeholders never shown); D112; a rule in the web interface guidelines snapshot (`.claude/skills/web-design-guidelines/references/command.md`).
2. The fix stays inside the modifiable files and changes no colour value, no content text, no dependency, and no decision listed in D112.
3. The fix is local: at most about 20 changed lines per finding.

Everything else is listed as "not fixed" with the reason.

Decided at briefing, so the builder does not re-decide them:
- **`#64748B` is not used as a text colour** although the user chose it as the "secondary" colour: it is 3.75:1 on the navy (D112). It is the button border colour. Not a finding.
- **Courses show no specific courses yet**: the slots wait for the user's codes and names (D112). Not fixed.
- **The email link opens a new tab**: the user asked for it; some browsers leave an empty tab beside the mail app. Not fixed.
- **The current section is marked by colour and by the line's length** (and `aria-current` for screen readers): colour is not the only signal. Not a finding.
- **The Links section leaves empty space below it on wide screens** (`lg:min-h-[70dvh]`): needed so Reading can be marked (D112). Not fixed.
- **No light mode**: the user chose a dark page. Not fixed.

## Steps
1. Show the Browser pane (`mcp__ccd_view__show_pane` pane `preview`).
2. **Critique** (`.claude/skills/impeccable/reference/critique.md`) as a "Read-only or delegated run": Assessment A inline, the report opening with `⚠️ DEGRADED: single-context (delegated read-only run)`; Assessment B with `impeccable detect --json` on the personal site's `app`, `components` and `lib` folders and on `URL` at `--viewport 390x844` and `--viewport 1280x800`; no snapshot persistence. The page is Read mode (a personal page someone reads), with the section nav as its one piece of Operate.
3. **Audit** (`reference/audit.md`): the five dimensions with 0-4 scores for `URL`. Theming: "dark only, by the user's choice (D112)".
4. **Web interface guidelines**: read `.claude/skills/web-design-guidelines/references/command.md` (bundled; no network) and review the review-scope files. Findings in its `file:line` format.
5. One table of every finding from steps 2-4: id, source, `file:line`, finding, decision (fix / not fixed), the rule it breaks or the reason.
6. Apply the "fix" rows in `~/Documents/personal-site`; after each, `npm run check` there. If anything was fixed: `rm -rf .next && npm run build`, `preview_start` name `personal`, and re-run M2b checks 6-8 on http://localhost:3011 (then `preview_stop`).
7. Run checks 1-7 below against `URL` (built-in browser `navigate`; `resize_window` as stated; reset to `desktop` afterwards). If step 6 changed files, checks 3-7 describe production before the fixes; say so in the report: the fixes reach production at `/done`.
8. If anything was written under `.impeccable/` in either repo, delete it (this repo's tracked `.impeccable/design.json` must stay unchanged).
9. Write the report at the end of this brief, under `## Report (step M2c, <date>)`, set the status file, report.

## Done when
| # | Check | Command or action | Expected |
|---|---|---|---|
| 1 | Production serves the redesign | `curl -s -o /tmp/m2c.html -w '%{http_code}\n' "$URL/"; grep -c PLACEHOLDER /tmp/m2c.html; grep -o 'name="theme-color" content="[^"]*"' /tmp/m2c.html; grep -o 'target="_blank"' /tmp/m2c.html \| wc -l; grep -o 'download="Dhruv-Tantia-resume.pdf"' /tmp/m2c.html \| wc -l; grep -c 'id="projects"' /tmp/m2c.html` | `200`; `0`; `content="#0F172A"`; `9`; `2`; `1` |
| 2 | Files and 404 | `curl -s "$URL/resume.pdf" \| shasum -a 256; for p in /resume.pdf /portrait.jpg /icon.svg /nope; do curl -s -o /dev/null -w "$p %{http_code} %{content_type}\n" "$URL$p"; done` | `0a03dcf1314c8139b129eb8eccfa479cfa80cf0e4138bd3a15db51f70eaf8c45`; `200 application/pdf`, `200 image/jpeg`, `200 image/svg+xml`, `404 text/html...` |
| 3 | Desktop, 1440 x 900 | M2b check 6 on `URL` | as M2b check 6 |
| 4 | Phone, 375 x 812 | M2b check 7 on `URL` | as M2b check 7 |
| 5 | Links and keyboard | M2b check 8 on `URL`; then Tab through the page from the top and list, in order, each focused element's accessible name and `outlineStyle` | as M2b check 8; order: Skip to content, Resume, LinkedIn, GitHub, Email, the five section links (About to Links), then the two project summaries that open (Stats Playground, p-insight; the panels start closed, so their links are not in the order), then the four buttons of "Resume and links" (the course and reading rows have no links); every focused element has `outlineStyle` `solid` |
| 6 | M3's anchor still works | `navigate` to `URL/#projects`, wait 1 s: `window.scrollY`, and the marked section link | greater than 0; `Projects` |
| 7 | Contrast on the live page | with `javascript_tool`: `getComputedStyle` color and background of the lede, a project summary (inside the raised panel), a course-area detail line, the Resume button and the marked section link; compute the WCAG ratio for each (the formula in `lib/palette.ts`) | every ratio at least 4.5 |
| 8 | Checks after fixes | in `~/Documents/personal-site`: `npm run check`; `git status --short` | exit 0, 45 tests; only "fix" rows' files, or nothing |
| 9 | Engine files and this repo | `git status --short` in this repo | only `docs/steps/M2c.md` (the report) |

## Approval (`/done`) for this step
In addition to WORKFLOW "Approving" (tick M2c, commit `PROJECT.md`, `docs/steps/STATUS.md` and `docs/steps/M2c.md` here on `phase-m`, push `phase-m`):
1. If the personal site has changes: re-run its `npm run check` and `npm run build`; stage the changed files by name; commit there with message `Review fixes after the redesign (Stats Playground step M2c)`; `git push origin main`. Report the commit hash. Otherwise say "no fixes; nothing pushed to the personal site".

## Record
At `/done`, under "Recorded in M2c (<date>)": the reviewer verdict, findings fixed and not fixed (counts), the production commit checked, and "Lighthouse on the personal site: [unverified] (pending, run by the user)".

## Commit message
`M2c: personal site redesign reviewed (critique, audit, guidelines) and checked on production at 375 px and desktop, keyboard and links`

## Report (step M2c, 2026-12-21)

⚠️ DEGRADED: single-context (delegated read-only run). Assessment A is my own reading of the source and the live page; Assessment B is `impeccable detect --json`. Mode: Read (a personal page), with the section nav as the one piece of Operate. Production checked: `https://personal-site-omega-six-40.vercel.app` at commit `6a71043` (CI `success`, Vercel status `success`).

### Assessment B: detector evidence
- `impeccable detect --json` on `~/Documents/personal-site/app`, `components`, `lib`: `[]`.
- On the live page at `--viewport 390x844`: one warning, `edge-flush-cards`: the last chip of the phone section bar is cut off at the right edge at rest (17 px past the edge). At `--viewport 1280x800`: one advisory, `straggler`: "Life." alone on the last line of the first About paragraph.

### Assessment A: critique and audit (0-4, for the live page)
| Dimension | Score | Why |
|---|---|---|
| Accessibility | 4 | Skip link, one `h1` then `h2` sections, `aria-current="location"` on the marked section, link notes read after the link text ("opens in a new tab", "downloads a PDF"), focus ring in cyan on every control, nothing is colour alone (the marked section also has a longer line, the status has a word). Contrast measured on the live page: body 16.23, muted text 6.96 on the page and 5.71 on the raised panels, cyan 9.88 on the page and 8.09 on panels, the Resume button 9.88, all above 4.5. |
| Performance | 4 | Static page, one stylesheet, three fonts through `next/font`, no images but the portrait (`width` and `height` set). The scroll handler is passive and runs once per animation frame. |
| Responsive | 4 | At 375 px: no horizontal scroll, one section bar (62 px) stuck at the top, every link at least 44 px tall, the marked chip always inside the window, the row returns to the start at the top of the page. From 1024 px: the column stays at the top, `top` 0. |
| Theming | n/a | Dark only, by the user's choice (D112). |
| Anti-patterns | 4 | No gradients, shadows, emoji, uppercase labels or icon library; one filled button, three outlined; the layout follows the written D112. |
Critique: the hierarchy is clear (name, then buttons, then the section list; sections each open with a short cyan rule that repeats the nav's marker line), the About text and portrait both start at the top, and the Courses block reads as one list. Open points, none of which break a written rule: the nav says "Links" while the section is headed "Resume and links" (decided in D112); the project names are plain text, not headings, so a screen reader's heading list shows only the sections.

### Guidelines review (`.claude/skills/web-design-guidelines/references/command.md`)
app/globals.css:55 - no `touch-action: manipulation` on links and summaries (fixed, F3)
app/globals.css - `transition` lists properties explicitly, none is `all`; reduced motion handled: pass
app/layout.tsx - skip link, `color-scheme` dark, `theme-color` equal to the page: pass
components/SectionNav.tsx:25 - layout reads (`getBoundingClientRect`) happen in a scroll handler once per frame, not in render: pass
components/Icons.tsx - decorative icons carry `aria-hidden`: pass
components/ProjectList.tsx, LinkButtons.tsx, RuledList.tsx - every link has a hover state; no `outline-none`: pass

### Findings and decisions
| Id | Source | `file:line` | Finding | Decision | Rule or reason |
|---|---|---|---|---|---|
| F1 | detector (390 px) | `components/SectionNav.tsx` (bar `ul`) | the last chip is cut off at the right edge at rest | not fixed | the cut-off chip is what tells a reader the row scrolls; no written rule asks for equal insets, and the row has a visible 20 px left inset |
| F2 | detector (1280 px) | `content/about.ts` (first intro paragraph) | "Life." alone on the last line | not fixed | advisory only; the text is the maker's words and no written rule covers widows in body text |
| F3 | guidelines | `app/globals.css:55` | no `touch-action: manipulation` | **fixed** | web interface guidelines, Touch & Interaction; 4 lines added in `@layer base` (`a, summary`), no colour, text or dependency touched |
| F4 | guidelines | headings, buttons | "Title Case for headings/buttons" | not fixed | the house rule is sentence case (DESIGN.md, CLAUDE.md); DESIGN.md wins |
| F5 | guidelines | `content/about.ts` | "second person, avoid first person" | not fixed | the About text is the maker's own words in the first person (CLAUDE.md placeholder and content rules) |
| F6 | audit | `lib/sections.ts` | nav label "Links" against the heading "Resume and links" | not fixed | decided in D112 |
| F7 | audit | `components/ProjectList.tsx` | project names are not headings | not fixed | no written rule; changing it changes the page outline, which D112 fixed |
| F8 | audit | `app/page.tsx` | the footer name sits inside `main`, so there is no `contentinfo` landmark | not fixed | no written rule; a one-word footer |
| F9 | keyboard, phone | live page | could a focused control sit under the sticky bar (WCAG 2.2, 2.4.11)? | no finding | Tab order walked on the live page at 375 px: every focused control ends at `top` 216 or lower, the bar's bottom is 62 |
7 findings and checks not fixed, 1 fixed, 1 not a finding.

### Checks run
- Before: CI `success`, Vercel status `success` for `6a71043`, local check 45 tests, build 3 routes.
- Check 1: `200`; `0` placeholders; `content="#0F172A"`; 9 new-tab links; 2 downloads; 1 `id="projects"`. Check 2: resume SHA-256 `0a03dcf1...8c45`; `/resume.pdf 200 application/pdf`, `/portrait.jpg 200 image/jpeg`, `/icon.svg 200 image/svg+xml`, `/nope 404`.
- Check 3 (desktop, production): About, Projects, Courses, Reading, Links marked in turn; sidebar `top` 0; About at the top; 1440 = 1440; no link under 44 px; no console errors; the portrait top-aligned with the text. Check 4 (375 px, production): one nav, bar `top` 0, each chip marked and inside the window, `scrollLeft` 0 and nothing marked at the top, 375 = 375, nothing under 44 px.
- Check 5: Resume has `download="Dhruv-Tantia-resume.pdf"` and no `target`; LinkedIn, GitHub, Email and both project links are `_blank` with `noopener noreferrer`. Tab order on desktop: Skip to content, Resume, LinkedIn, GitHub, Email, About, Projects, Courses, Reading, Links, the Stats Playground and p-insight summaries, then the four buttons of "Resume and links", every `outlineStyle` `solid`.
- Check 6: `URL/#projects` scrolled 659 px and Projects is the marked section. Check 7: lede 6.96, project summary line 5.71, area detail 6.96, Resume button 9.88, marked nav link 9.88, project link 8.09, body text 16.23.
- The live CSS holds `@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}` and the reduced-motion rule (`scroll-behavior:auto`, durations 0.01 ms).
- After F3 (local build, port 3011): `npm run check` 45 tests; build 3 routes; `touch-action: manipulation` on `a` and `summary`; desktop and 375 px sections, bar, buttons and overflow as before; no console errors.
- The fix is in `~/Documents/personal-site/app/globals.css`, not yet committed or pushed: `/done` commits and pushes it, and production shows it after that. Checks 3-7 above describe production before the fix.
- Not run, by design (D60): Lighthouse.
