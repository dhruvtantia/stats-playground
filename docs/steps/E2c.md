# E2c. Launch gate answers (U1-U5) recorded, Lighthouse and smoke on production

Executor: Sonnet (`/go`)
Depends on: E2b. Runs while E2 waits on the user (D65); E2 is not ticked here (D97).
User actions during this step: none. Afterwards: U6, the real-phone look (see "How this step ends").
Approvals already given (user, 17 Dec 2026): the U2-U5 answers below; `npx --yes lighthouse@13.8.0` against the live URL (output to the session scratchpad only, nothing installed globally); branch `phase-e2c` (stay on it, D98). Decided at briefing: D97.

## Goal
Docs only. The launch gate items the user has answered are written into `PROJECT.md`, so the plan no longer lists them as open: U1 content (measured as done), U2 Lighthouse, U3 domain, U4 and U5 (= D66, D67). The builder then confirms on the live site what was measured locally: Lighthouse 13.8.0 (mobile) on all 12 pages of https://stats-playground-woad.vercel.app, and a curl smoke of every sitemap route plus `/resume.pdf` and `/portrait.svg`. E2 itself stays unticked until the user's real-phone look (U6).

## Before you start
| Check | Command | Expected |
|---|---|---|
| Branch | `git branch --show-current` | `phase-e2c` |
| Clean tree, pushed | `git status --short; git fetch origin && git rev-parse HEAD origin/phase-e2c` | no status output; the two hashes are equal |
| E2b done, E2 not | `grep -c '^- \[x\] \*\*E2b\*\*' PROJECT.md; grep -c '^- \[ \] \*\*E2\*\*' PROJECT.md` | `1` and `1` |
| Production is `main` at 32e81b1 | `git rev-parse --short origin/main` | `32e81b1` |
| Production answers | `curl -s -o /dev/null -w "%{http_code}" https://stats-playground-woad.vercel.app/` | `200` |
| Chrome present | `ls "/Applications/Google Chrome.app"` | exists (Lighthouse uses it; nothing is downloaded but `lighthouse@13.8.0` through npx, approved) |

## Files
- Modify: `PROJECT.md` (section 7 "Recorded values": one new paragraph; section 8: rows Q11 and Q15), `docs/steps/E2c.md` (the report, appended at the end).
- Must not touch: every site file (`app/`, `components/`, `content/`, `lib/`, `tools/`, `public/`, config), every other brief, `PROJECT.md` sections 0-6 and the decision rows of section 7. (`/done` still ticks `PROJECT.md` and updates `docs/steps/STATUS.md`.)

## Steps
1. Run the U1 measurement (check 3).
2. Run Lighthouse on production (block below). Write the 12 results into the report table.
3. Run the production smoke (block below).
4. Make the two `PROJECT.md` edits below, filling the `<...>` slots with the measured values.
5. Run every "Done when" check, then append `## Report (step E2c, <date>)` to this brief: the Lighthouse table, the smoke output, the checks table with real output.
6. Set STATUS to `built` (all checks pass) or `checks-failed`. Do not tick anything. Do not commit.

## Specifications

### Decisions already made (do not re-decide)
- **U1 content**: supplied by the user before E2b (`aboutLaunchReady` and `projectsLaunchReady` are `true`; E2b's brief measured it). E2c only measures that it still holds in production.
- **U2 Lighthouse** (user's answer): Lighthouse 13.8.0, mobile, a local `next start` build of `main` at 32e81b1: performance 1.00 and accessibility 1.00 on all 12 pages (`/`, `/lab`, the eight tool pages, `/about`, `/projects`), single runs. E2c adds the same run on the live URL. Thresholds unchanged (PROJECT.md section 3 E2, D53): accessibility at least 0.95, performance at least 0.90, mobile. Measured at briefing on production: `/` 1.00/1.00, `/lab/mcmc` 1.00/1.00.
- **Performance is noisy on a live network.** If a page's first performance score is below 0.90, run that page twice more and record all three; it passes if the median is at least 0.90. Accessibility is recorded from the first run and is not re-run. This rule is fixed before the run and is not a widened threshold.
- **U3 domain** (user's answer): keep `https://stats-playground-woad.vercel.app` for now (`lib/site.ts` unchanged). The user will buy a domain later and attach it in the Vercel dashboard themselves; switching `SITE_URL` then is a later step K1, not briefed now.
- **U4 = D66** (bar token `#848D94`), **U5 = D67** (colour-only hover). Both built in E3 and live.
- **U6** (real-phone look) is the user's alone; the merge of `main` that E2 also listed is already done (`main` = 32e81b1, production). E2 is ticked after U6 only, with commit message `E2: launch gate passed` (D97).

### Lighthouse on production (check 4)
`$SCRATCH` is this session's scratchpad directory (use `$TMPDIR` only if the session has none). Nothing is written in the repo.
```bash
B=https://stats-playground-woad.vercel.app; mkdir -p "$SCRATCH/e2c-lh"
for p in / /lab /lab/confidence-intervals /lab/central-limit-theorem /lab/distribution-explorer /lab/power-and-sample-size /lab/monte-carlo /lab/mcmc /lab/gradient-descent /lab/bias-variance /about /projects; do
  n=$(printf '%s' "$p" | tr '/' '_')
  npx --yes lighthouse@13.8.0 "$B$p" --only-categories=performance,accessibility \
    --output=json --output-path="$SCRATCH/e2c-lh/lh$n.json" --chrome-flags="--headless=new" --quiet
  node -e "const r=require('$SCRATCH/e2c-lh/lh$n.json');console.log('$p', r.lighthouseVersion, r.configSettings.formFactor, r.categories.performance.score.toFixed(2), r.categories.accessibility.score.toFixed(2))"
done
```
Each line must read `<path> 13.8.0 mobile <performance> <accessibility>`. A re-run for the noise rule uses the same command for that one path, with `-2` and `-3` added to the output file name.

### Production smoke (check 5)
```bash
B=https://stats-playground-woad.vercel.app
paths=$(curl -s $B/sitemap.xml | grep -o '<loc>[^<]*' | sed "s#<loc>$B##")
echo "$paths" | wc -l
for p in $paths; do h=$(curl -s -w '\n%{http_code}' "$B$p"); printf '%s %s og:image=%s placeholders=%s\n' "$p" "${h##*$'\n'}" "$(printf '%s' "$h" | grep -c '<meta property="og:image" content="https://stats-playground-woad.vercel.app/')" "$(printf '%s' "$h" | grep -o '\[PLACEHOLDER\]' | wc -l | tr -d ' ')"; done
for p in /resume.pdf /portrait.svg /robots.txt /sitemap.xml /lab/nope /nope; do printf '%s ' $p; curl -s -o /dev/null -w "%{http_code} %{content_type}\n" "$B$p"; done
```
Expected (measured at briefing): 12 paths, in this order: `/`, `/lab`, `/projects`, `/about`, `/lab/confidence-intervals`, `/lab/central-limit-theorem`, `/lab/distribution-explorer`, `/lab/power-and-sample-size`, `/lab/monte-carlo`, `/lab/mcmc`, `/lab/gradient-descent`, `/lab/bias-variance`; every one `200 og:image=1 placeholders=0`. Then `/resume.pdf 200 application/pdf`, `/portrait.svg 200 image/svg+xml`, `/robots.txt 200 text/plain; charset=utf-8`, `/sitemap.xml 200 application/xml`, `/lab/nope 404 text/html; charset=utf-8` (production already answers 404 here, measured; only a local `next start` gives the soft 200, which J1 fixes), `/nope 404 text/html; charset=utf-8`.

### `PROJECT.md` edit 1: section 7, after the paragraph that starts `**Recorded in I7 (16 Dec 2026):**`
Insert one blank line and this paragraph (fill each `<...>` with the measured value; scores with two decimals):
```markdown
**Recorded in E2c (<date>):** launch gate answers (D97). U1 content: supplied; `aboutLaunchReady` and `projectsLaunchReady` true, no `[PLACEHOLDER]` on any of the 12 sitemap pages in production. U2 Lighthouse 13.8.0 mobile, the user's run on a local `next start` build of `main` at 32e81b1: performance 1.00 and accessibility 1.00 on all 12 pages (/, /lab, the eight tool pages, /about, /projects), single runs. E2c's run on https://stats-playground-woad.vercel.app (mobile, performance/accessibility): / <p>/<a>, /lab <p>/<a>, /lab/confidence-intervals <p>/<a>, /lab/central-limit-theorem <p>/<a>, /lab/distribution-explorer <p>/<a>, /lab/power-and-sample-size <p>/<a>, /lab/monte-carlo <p>/<a>, /lab/mcmc <p>/<a>, /lab/gradient-descent <p>/<a>, /lab/bias-variance <p>/<a>, /about <p>/<a>, /projects <p>/<a><, plus any noise-rule re-runs as "(re-runs <p2>, <p3>)">. U3 domain: keep stats-playground-woad.vercel.app; the user buys a domain later and attaches it in the Vercel dashboard (step K1, not briefed). U4 = D66, U5 = D67. Production smoke: 12 sitemap routes 200 with og:image, /resume.pdf and /portrait.svg 200, /lab/nope and /nope 404. U6 (real-phone look) waiting for the user.
```

### `PROJECT.md` edit 2: section 8
- Row Q11: replace the whole row with
  `| Q11 | ~~Domain name (affects metadata and sitemap base URL)~~ Answered 17 Dec 2026: keep the vercel.app URL for now; the user buys a domain later and attaches it in the Vercel dashboard, then step K1 changes `SITE_URL` (D97). | K1 (not briefed) | |`
- Row Q15: replace the text in its first column only, from `Content you need to supply` up to the end of that column, with
  `~~Content you need to supply~~ Answered: the user supplied it before E2b; both launch-ready flags are true (D97).`
  and its last two columns with `| | |` (empty). The row keeps its `| Q15 |` start and its column count (4 columns).

## Pitfalls
- Do not edit `lib/site.ts`, any content file or any site file. Do not run Lighthouse against `localhost`: the user already did; this run is the live URL.
- Lighthouse prints Chrome warnings to stderr; only the `node -e` lines matter. If a run fails outright (no JSON), run that page again once; if it fails again, that check fails with the error in the report.
- Do not tick E2 or E2c, do not commit, do not change STATUS beyond `built`/`checks-failed`. `/done` does the rest as "How this step ends" says.
- The smoke loop's `$'\n'` needs bash or zsh; run it with `bash -c` if your shell is `sh`.

## Done when
| # | Check | Command or action | Expected |
|---|---|---|---|
| 1 | Docs only | `git status --short` | ` M PROJECT.md`, ` M docs/steps/E2c.md` and nothing else (STATUS too once set) |
| 2 | Only the two sections changed | `git diff -U0 PROJECT.md \| grep '^@@'` | hunks only in section 7 "Recorded values" (after the I7 paragraph) and the Q11 and Q15 rows of section 8 |
| 3 | U1 holds | `grep -c 'aboutLaunchReady = true' content/about.ts; grep -c 'projectsLaunchReady = true' content/projects.ts; npx vitest run content` | `1`, `1`; content tests pass |
| 4 | Lighthouse on production | block above | 12 lines, every one `13.8.0 mobile`; accessibility at least 0.95 on all 12; performance at least 0.90 on all 12 (median of three where the noise rule applied) |
| 5 | Production smoke | block above | as listed under the block |
| 6 | Record complete | `grep -c '^\*\*Recorded in E2c' PROJECT.md; grep -A0 '^\*\*Recorded in E2c' PROJECT.md \| grep -c '<'` | `1`; `0` (no unfilled `<...>` slot) |
| 7 | Checks green | `npm run check` | exit 0; Vitest 34 files, 1111 tests |

## How this step ends (D97, as D65)
- The builder sets `state: built` if checks 1-7 pass. Review and `/done` (or `/auto` after a reviewer `PASS`) tick **E2c only**, commit `PROJECT.md`, `docs/steps/E2c.md` and `docs/steps/STATUS.md` with the commit message below and push `phase-e2c`.
- Then, instead of `step: none`, `/done` sets STATUS to `step: E2`, `state: waiting-for-input`, `executor: Sonnet`, note `Launch waits for you: U6, open every page of https://stats-playground-woad.vercel.app on a real phone, then /go phone look fine (or say what is wrong) (docs/steps/E2c.md)`. Under `/auto` this is a stop condition. This is a deliberate exception to WORKFLOW "Approving" step 5, as D65 was.
- **When the user answers U6** with `/go <input>` (STATUS `waiting-for-input`, step E2):
  - Input says the phone look is fine: append to the E2c paragraph in section 7 the sentence `U6: the user looked at every page on a real phone on <date>: fine.`; add the E2 record paragraph after it: `**Recorded in E2 (<date>):** launch gate passed: U1-U5 as recorded in E2c, U6 phone look fine; production is main at <short sha of origin/main>, Ready.`; set `state: built`, `step: E2`. `/done` then re-runs only checks 3, 5 and 7 of this brief (not E2.md's B-checks, whose file hashes predate E2b and E3), ticks **E2**, commits `PROJECT.md` and `docs/steps/STATUS.md` with message `E2: launch gate passed`, pushes `phase-e2c`, and sets STATUS to `none`. The next step is then J1.
  - Input names a problem: change nothing in the site; record the problem in the STATUS note and stay `waiting-for-input`; tell the user `/go-opus <the problem>` briefs a fix step. E2 stays unticked.
- While E2 waits, it is the first unticked line in section 2 but is not "built" again: its brief's build part is done (D65, D97). The next action is whatever STATUS names.

## Record
At E2c's `/done`: nothing more (the record is this step's content, edit 1). At E2's `/done`: the two sentences in "When the user answers U6".

## Commit message
`E2c: launch gate answers U1-U5 recorded (Lighthouse on production, domain stays vercel.app, Q16/Q17 = D66/D67), production smoke; U6 phone look waiting for the user`

## Report (step E2c, 17 Dec 2026)

### Lighthouse 13.8.0 mobile on https://stats-playground-woad.vercel.app (performance / accessibility, single runs)
| Path | Perf | A11y |
|---|---|---|
| / | 1.00 | 1.00 |
| /lab | 1.00 | 1.00 |
| /lab/confidence-intervals | 1.00 | 1.00 |
| /lab/central-limit-theorem | 1.00 | 1.00 |
| /lab/distribution-explorer | 1.00 | 1.00 |
| /lab/power-and-sample-size | 1.00 | 1.00 |
| /lab/monte-carlo | 0.97 | 1.00 |
| /lab/mcmc | 0.98 | 1.00 |
| /lab/gradient-descent | 1.00 | 1.00 |
| /lab/bias-variance | 0.99 | 1.00 |
| /about | 1.00 | 1.00 |
| /projects | 1.00 | 1.00 |

No page was below 0.90, so the noise rule did not apply.

### Production smoke
12 sitemap paths, each `200 og:image=1 placeholders=0`, in the expected order. `/resume.pdf 200 application/pdf`, `/portrait.svg 200 image/svg+xml`, `/robots.txt 200 text/plain; charset=utf-8`, `/sitemap.xml 200 application/xml`, `/lab/nope 404 text/html; charset=utf-8`, `/nope 404 text/html; charset=utf-8`.

### Checks
| # | Result |
|---|---|
| 1 | Pass: `M PROJECT.md`, `M docs/steps/E2c.md` (STATUS too once set) |
| 2 | Pass: hunks `@@ -800,0 +801,2 @@` (section 7, after the I7 paragraph), `@@ -819 +821 @@` (Q11), `@@ -823 +825 @@` (Q15) |
| 3 | Pass: `1`, `1`; `vitest run content` 2 files, 16 tests passed |
| 4 | Pass: 12 lines, all `13.8.0 mobile`; a11y 1.00 on all; perf 0.97 to 1.00 |
| 5 | Pass: as above |
| 6 | Pass: `1`; `0` |
| 7 | Pass: `npm run check` exit 0; Vitest 34 files, 1111 tests |
