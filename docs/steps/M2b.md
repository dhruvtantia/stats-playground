# M2b. Personal site redesign: dark navy, sticky section nav, link behaviour, Courses slots

Executor: Sonnet (`/go`)
Depends on: M2 (ticked; production URL `https://personal-site-omega-six-40.vercel.app` recorded). This repo: branch `phase-m`, no file changes here.
User actions during this step: none. At `/done`: none (the push goes to `dhruvtantia/personal-site`, which Vercel deploys to production).
Approvals already given: the user's feedback of 20 Dec 2026 (`/go-opus`, five points) and their two answers at batch 15 briefing: palette "Dark page", layout "Sticky left column". Logged as D112. Pushing the personal site's `main` at `/done` is approved by that feedback ("Put these steps before M3").

## Goal
The personal site at `~/Documents/personal-site` gets the user's redesign (D112): a dark navy page with cyan accents whose text contrast is tested; from 1024 px a sticky left column with the name, lede, buttons and a section nav that marks the section being read, the sections on the right, all left-aligned from the top; below 1024 px a row of section links stuck to the top of the window; distinctive buttons (the resume filled cyan and downloading, LinkedIn, GitHub and email outlined and opening in a new tab); a Courses section with slots for specific courses that appear once their code and name are filled in; smooth scrolling only when the reader has not asked for reduced motion. Content is otherwise unchanged. Nothing changes on Stats Playground.

## What was measured at briefing (scratch copy of the personal site at 47a8dc1, Node 26.15.0, Next 16.5.1)
- The 25 files in `docs/steps/M2b-files/` (each with an extra `.txt` ending, so this repo's lint, types and tests skip them) copied over a fresh copy, plus `git rm components/SiteHeader.tsx`, reproduce the prototype: `shasum -a 256 -c` on `SHA256SUMS` prints 25 `OK`; `git status --short` shows 26 lines (12 `M`, 13 `??`, 1 `D`).
- `npm run check`: exit 0, ESLint clean, `tsc` clean, Vitest 6 files, 45 tests. No dependency change (`package.json` and `package-lock.json` untouched).
- `npm run build`: exit 0; routes `○ /`, `○ /_not-found`, `○ /icon.svg`. In `.next/server/app/index.html`: 0 `PLACEHOLDER`, 4 `data-testid="project"`, 2 `<details`, 0 `data-testid="courses"` (every course slot is still a placeholder), 9 `target="_blank"`, 2 `download="Dhruv-Tantia-resume.pdf"`, 2 `aria-label="Sections"`, `<title>Dhruv Tantia`, `name="theme-color" content="#0F172A"`. The built CSS has one `prefers-reduced-motion:no-preference` block holding the only `scroll-behavior:smooth`.
- Built-in browser, `next start`, 1440 x 900: the left column stays at `top` 0 while the page scrolls; scrolling each section's heading into view marks, in turn, About, Projects, Courses, Reading, Links (`aria-current="location"` on the visible nav); at the top of the page, About; no horizontal scroll; every visible `a` and `summary` (the skip link aside) at least 44 px tall.
- 375 x 812: exactly one visible `nav[aria-label=Sections]` (the bar), 62 px tall, `top` 0 while scrolling; each section marks its chip, and the marked chip is fully inside the window (with Links marked the row is scrolled sideways by 136 px; back at the top of the page it returns to 0 and nothing is marked); `scrollWidth` = `clientWidth` = 375; no link under 44 px.

## Before you start
| Check | Command | Expected |
|---|---|---|
| This repo | `git branch --show-current; git status --short` | `phase-m`; empty |
| M2 done, M2b open | `grep -c '^- \[x\] \*\*M2\*\*' PROJECT.md; grep -c '^- \[ \] \*\*M2b\*\*' PROJECT.md` | `1`, `1` |
| Reference files intact | `shasum -a 256 docs/steps/M2b-files/SHA256SUMS; find docs/steps/M2b-files -type f -name '*.txt' \| wc -l` | `6844a300f99766fe87de719b2cb0b02035163d7292a6b93bf47b376c58e4761c`; `25` |
| Personal site as M1 left it | `cd ~/Documents/personal-site && git branch --show-current && git status --short && git fetch -q origin && git rev-parse HEAD origin/main; cd - >/dev/null` | `main`; no status lines; both `47a8dc15f9699c8dea43fb63954a4e7e399acc10` |
| Toolchain | `node -v; npm -v` | `v26.x`, `11.x` |

If the personal site has commits past 47a8dc1 or local changes: stop and report; do not overwrite them.

## Files
All in `~/Documents/personal-site` (not this repo):
- Modify (replaced whole from `docs/steps/M2b-files/`): `README.md`, `app/globals.css`, `app/icon.svg`, `app/layout.tsx`, `app/not-found.tsx`, `app/page.tsx`, `components/ProjectList.tsx`, `components/RuledList.tsx`, `components/SpotifyCard.tsx`, `content/about.ts`, `content/content.test.ts`, `lib/sections.ts`.
- Create (from the same folder): `components/Anchor.tsx`, `components/CourseList.tsx`, `components/CourseList.test.tsx`, `components/Icons.tsx`, `components/LinkButtons.tsx`, `components/SectionNav.tsx`, `components/Sidebar.tsx`, `lib/active-section.ts`, `lib/active-section.test.ts`, `lib/links.ts`, `lib/links.test.tsx`, `lib/palette.ts`, `lib/palette.test.ts`.
- Delete (`git rm`): `components/SiteHeader.tsx`.
- Must not touch: every other file there, in particular `package.json`, `package-lock.json`, `content/projects.ts`, `content/papers.ts`, `content/placeholder.ts`, `components/SpotifyCard.test.tsx`, `public/*`, `.github/*`; and every file of this repo. (`/done` still ticks `PROJECT.md` and updates `docs/steps/STATUS.md` here.)

## Steps
1. Run "Before you start".
2. Copy the files and delete the old header (from this repo's root):
   ```bash
   SRC="$PWD/docs/steps/M2b-files"; DEST="$HOME/Documents/personal-site"
   (cd "$SRC" && find . -type f -name '*.txt' | while read -r f; do mkdir -p "$DEST/$(dirname "$f")"; cp "$f" "$DEST/${f%.txt}"; done)
   git -C "$DEST" rm -q components/SiteHeader.tsx
   ```
3. In `~/Documents/personal-site`: run checks 1-5 (`rm -rf .next` before `npm run build`, so no stale page is read).
4. Browser checks 6-8: `preview_start` name `personal` (in this repo's `.claude/launch.json`: `next start -p 3011` in the personal site, on the build from step 3). Use `resize_window` with width 1440, height 900 for check 6 and preset `mobile` for check 7, reloading after each resize; reset to preset `desktop` afterwards and `preview_stop` the server.
5. Run check 9, set the status file, report. "Look at this yourself" gives http://localhost:3011 (if the server is still running) or says to run `npm run build && npm run start` in `~/Documents/personal-site`, and says that `/done` pushes to production.

## Specifications

### Decisions already made (do not re-decide; D112)
- Palette (`app/globals.css` `:root` and `lib/palette.ts`, kept equal by a test): `--page #0F172A`, `--raised #1E293B`, `--fg #F4F4F4`, `--muted #94A3B8`, `--line #334155`, `--edge #64748B`, `--accent #22D3EE`, `--accent-hover #67E8F9`; Tailwind utilities `bg-page`, `text-fg`, `border-edge`, etc. The old Paper, Surface, Ink, Graphite, Hairline and Control tokens are gone from the personal site (Stats Playground keeps its own). `#64748B` is never a text colour.
- Fonts: Newsreader (About prose, project details), IBM Plex Sans (everything else), IBM Plex Mono (section nav, statuses, course codes), all through `next/font/google`. Type scale gains `text-h1` (3rem) for the name from 1024 px.
- Layout: `app/page.tsx` is a `max-w-6xl` container, from `lg` (1024 px) a grid of `minmax(0,20rem)` and `minmax(0,1fr)`; `components/Sidebar.tsx` is the left column (`lg:sticky lg:top-0`); below `lg` the Sidebar's content comes first, then `SectionNav variant="bar"` stuck to the top (`lg:hidden`), then `main#main`. The footer (the name) ends the right column. `app/layout.tsx` holds only the fonts, metadata, `themeColor` and the skip link.
- Section order and nav: About, Projects, Papers (only when `content/papers.ts` has entries), Courses, Reading, Links (`lib/sections.ts`). The current section is the last one whose top has reached 30% of the window height, or the last section at the bottom of the page (`lib/active-section.ts`, tested); marked with `aria-current="location"`. The Links section is at least `70dvh` tall from `lg`, so Reading can be marked.
- Links (`lib/links.ts`, `components/Anchor.tsx`, tested): `/resume.pdf` gets `download="Dhruv-Tantia-resume.pdf"`; every `https://` and `mailto:` link gets `target="_blank"` and `rel="noopener noreferrer"`; both add a screen-reader note; anchors (`#...`) and other site paths get nothing.
- Courses (`content/about.ts`): `education` (the degree row), `courses` (four slots keyed `stat-442`, `stat-443`, `advanced-regression`, `logistic-regression`, code and name `PLACEHOLDER`), `coursework` (the four existing course-area rows). `components/CourseList.tsx` shows a course only when neither its code nor its name holds the placeholder. Do not fill the slots: the user looks the courses up (CLAUDE.md placeholder rule).
- Reduced motion: smooth scrolling only inside `@media (prefers-reduced-motion: no-preference)`; the existing reduced-motion rule stays; `SectionNav`'s sideways scroll uses `behavior: 'auto'` when reduced motion is on.

### Files
The exact contents are the files in `docs/steps/M2b-files/`; `SHA256SUMS` lists each target file's hash. What each holds:

| File | Holds |
|---|---|
| `app/globals.css` | the palette, font and type tokens, focus ring and selection in cyan, `prose-read`, the smooth-scroll and reduced-motion rules |
| `app/layout.tsx`, `app/page.tsx`, `app/not-found.tsx`, `app/icon.svg` | fonts, metadata and skip link; the two-column page and its sections; the 404 in the new colours; the icon as cyan bars on navy |
| `components/Sidebar.tsx`, `SectionNav.tsx`, `LinkButtons.tsx`, `Anchor.tsx`, `Icons.tsx` | left column; the section nav (`column` and `bar`); the four buttons; the link that applies `lib/links.ts`; three inline line icons |
| `components/ProjectList.tsx`, `RuledList.tsx`, `SpotifyCard.tsx`, `CourseList.tsx` | restyled panels and rows (links through `Anchor`); the Courses block |
| `content/about.ts`, `lib/sections.ts`, `lib/links.ts`, `lib/active-section.ts`, `lib/palette.ts` | content with the Courses split; section list; link behaviour; current-section rule; palette and WCAG contrast |
| `content/content.test.ts`, `components/CourseList.test.tsx`, `lib/links.test.tsx`, `lib/active-section.test.ts`, `lib/palette.test.ts` | 45 tests in all with `components/SpotifyCard.test.tsx` (unchanged) |
| `README.md` | the new palette, the course slots and how links open |

## Pitfalls
- Copy into `~/Documents/personal-site`, never into this repo. If `git status --short` here shows anything after step 2, stop and report.
- Do not edit the stored files or any test to make a check pass (CLAUDE.md hard rule); a failing check goes to the diagnosis rule.
- `requestAnimationFrame` does not run in a hidden tab: if the browser pane is hidden, the section nav does not update and checks 6-7 fail falsely. Check `tabs_context`; if the pane is hidden, show it (`mcp__ccd_view__show_pane`, pane `preview`) and run the check again.
- The phone bar's sideways scroll is smooth: wait 1.5 s after scrolling before reading `scrollLeft`.
- `next start` keeps serving the build it started with: rebuild before `preview_start`, and stop any server on 3011 left from earlier steps first (`lsof -ti tcp:3011`; stop only a `next start` from the personal site).
- Do not commit or push in the personal site: that is `/done`.

## Done when
Checks 1-8 run in `~/Documents/personal-site`, 9 in this repo.

| # | Check | Command or action | Expected |
|---|---|---|---|
| 1 | Files as briefed | `shasum -a 256 -c /Users/dhruvtantia/Documents/stats-playground/docs/steps/M2b-files/SHA256SUMS \| grep -vc ': OK$'; test -e components/SiteHeader.tsx && echo still-there \|\| echo removed` | `0`; `removed` |
| 2 | Only the briefed files changed | `git status --short \| wc -l; git status --short \| grep -c '^ M'; git status --short \| grep -c '^??'; git status --short \| grep -c '^D '; git diff --quiet HEAD -- package.json package-lock.json content/projects.ts content/papers.ts content/placeholder.ts components/SpotifyCard.test.tsx public && echo untouched` | `26`; `12`; `13`; `1`; `untouched` |
| 3 | All checks | `npm run check` | exit 0; Vitest 6 files, 45 tests |
| 4 | Build | `rm -rf .next && npm run build` | exit 0; routes `/`, `/_not-found`, `/icon.svg`, all `○` |
| 5 | Built page | `H=.next/server/app/index.html; grep -c PLACEHOLDER $H; for p in 'data-testid="project"' '<details' 'data-testid="courses"' 'target="_blank"' 'download="Dhruv-Tantia-resume.pdf"' 'aria-label="Sections"'; do grep -o "$p" $H \| wc -l; done; grep -o 'name="theme-color" content="[^"]*"' $H; grep -o 'prefers-reduced-motion:no-preference' .next/static/chunks/*.css \| wc -l; grep -o 'scroll-behavior:smooth' .next/static/chunks/*.css \| wc -l` | `0`; `4`, `2`, `0`, `9`, `2`, `2`; `content="#0F172A"`; `1`; `1` |
| 6 | Desktop, 1440 x 900 | On http://localhost:3011/ with `javascript_tool`: for each id in `about`, `projects`, `courses`, `reading`, `links`: `scrollIntoView({behavior:'instant'})`, wait two animation frames, read the text of the visible `nav[aria-label=Sections] a[aria-current=location]`; then `header.getBoundingClientRect().top`; then scroll to 0 and read the marked link again; `document.documentElement.scrollWidth` and `clientWidth`; visible `a` and `summary` (not `.sr-only`) under 44 px tall; console errors; screenshot of the top of the page | `About`, `Projects`, `Courses`, `Reading`, `Links`; `0`; `About`; `1440` = `1440`; none; none; name, lede and four buttons (Resume filled cyan) on the left, the section nav below them with About marked, "About" heading and text at the top right with the portrait beside it, top-aligned |
| 7 | Phone, 375 x 812 | After `resize_window` mobile and a reload: count of visible `nav[aria-label=Sections]`; for each id as in check 6, after scrolling wait 1.5 s, then the marked link's text, the bar's `getBoundingClientRect().top`, and whether the marked link lies inside 0..375 horizontally; then scroll to 0, wait 1.5 s, read the bar list's `scrollLeft` and the marked link; `scrollWidth` = `clientWidth`; visible `a` and `summary` under 44 px; screenshot of the top | `1`; `About`, `Projects`, `Courses`, `Reading`, `Links`, each with bar top `0` and inside `true`; `0` and none marked; `375` = `375`; none; name, lede, buttons, then the bar of section links, nothing cut off |
| 8 | Links and keyboard | At desktop: attributes of the four `header` buttons (`href`, `target`, `rel`, `download`); a project link's `target` after opening the first `summary`; press Tab once from the top of a fresh load and read `document.activeElement.textContent` and whether its box is at least 1 px wide and visible; press Enter and read `document.activeElement.id` | Resume: `download="Dhruv-Tantia-resume.pdf"`, no `target`; LinkedIn, GitHub, Email: `target="_blank"`, `rel="noopener noreferrer"`; project link `_blank`; `Skip to content`, visible; `main` |
| 9 | This repo unchanged | in this repo: `git status --short` | empty |

## Approval (`/done`) for this step
In addition to WORKFLOW "Approving" (tick M2b, commit `PROJECT.md` and `docs/steps/STATUS.md` here on `phase-m`, push `phase-m`):
1. In `~/Documents/personal-site`, re-run checks 1-5.
2. Stage by name the 25 paths in `SHA256SUMS` (`git add` with each path) plus the deletion already staged by `git rm`; never `git add -A` or `.`. `git status --short` must then show nothing unstaged and nothing untracked except ignored files.
3. Commit there with message `Redesign: dark navy and cyan, sticky section nav, links open in new tabs, resume downloads, course slots (Stats Playground step M2b)` and `git push origin main`. Vercel deploys it to production.
4. Report both commit hashes and both push results, https://github.com/dhruvtantia/personal-site/actions, and that M2c checks the live site.

## Record
- Personal site redesign commit `<hash>` on `main` of `dhruvtantia/personal-site` (from `/done`).

## Commit message
`M2b: personal site redesign (dark navy and cyan, sticky section nav, new-tab links, resume download, course slots) built and checked locally; pushed to production at approval`
