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
