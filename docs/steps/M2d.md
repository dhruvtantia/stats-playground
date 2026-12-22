# M2d. Personal site: light card layout (replaces the dark redesign), more reading

Executor: Sonnet (`/go`)
Depends on: M2c (ticked; personal site `main` at `a6423b0`). This repo: branch `phase-m`, no file changes here.
User actions during this step: none before the look at the end. `/done` pushes to `dhruvtantia/personal-site`, which Vercel deploys to production.
Approvals already given: the user's feedback of 21 Dec 2026 (`/go-opus`), logged as D113. The push at `/done` is approved by typing `/done` after looking at the result.

## Goal
The personal site at `~/Documents/personal-site` drops the dark navy look (D112) for a light one in the style the user pointed to (yasern.ca): one column of white rounded cards on a light gray page, a round photo with the name, the resume button and icon links at the top, and a slim section menu that follows the scroll. Restrained and professional: no monospace type, no emoji. Reading gains the Berkshire Hathaway and Amazon shareholder letters and three empty slots. Everything else D112 decided stays (new-tab links, resume download, left-aligned About, Courses slots, reduced motion). Nothing changes on Stats Playground.

## What was measured at briefing (fresh clone of the personal site at a6423b0, Node 26.15.0, Next 16.5.1)
- The 19 files in `docs/steps/M2d-files/` (each with an extra `.txt` ending) copied over the clone, plus `git rm` of `components/Sidebar.tsx` and `components/LinkButtons.tsx`: `SHA256SUMS` all `OK`; `git status --short` 21 lines (18 ` M`, 1 `??`, 2 `D `).
- `npm run check`: exit 0, 6 test files, 42 tests (45 before: the palette has fewer colour pairs to test, and two reading-line tests are new). `npm run build`: exit 0, routes `/`, `/_not-found`, `/icon.svg`. No dependency change.
- Contrast: navy on the page 16.23, navy on a card 17.85, `#64748B` on a card 4.76, on the page 4.33 (so muted text is used on cards only), cyan on a card 1.81 (so cyan is never text).
- Built-in browser on `next start`: at 1440 x 900 and 375 x 812 scrolling marks About, Projects, Courses, Reading, Links in turn, nothing at the top; no sideways scroll at 1440, 1024 or 375; no console errors. Each section link, clicked, is the marked one (checked at 1024 and 375). At 375 no link under 44 px. At 1024 the menu sits at left 16, 112 wide, clear of the column at 152. `impeccable detect` on `app`, `components`, `lib`: `[]`.
- The browser pane drew 2 frames a second: a check that reads the mark sooner than about 1 s after scrolling reports the previous section.
- `https://www.berkshirehathaway.com/letters/letters.html` answered 200. Amazon's letters page refused a scripted request (403), so that row has no link; the user can add one.

## Before you start
| Check | Command | Expected |
|---|---|---|
| This repo | `git branch --show-current; git status --short` | `phase-m`; empty |
| M2c done, M2d open | `grep -c '^- \[x\] \*\*M2c\*\*' PROJECT.md; grep -c '^- \[ \] \*\*M2d\*\*' PROJECT.md` | `1`, `1` |
| Reference files | `shasum -a 256 docs/steps/M2d-files/SHA256SUMS; find docs/steps/M2d-files -type f -name '*.txt' \| wc -l` | `50205511331532190fe81b2d0172c1d206075fad21024ba5c71f063a1260082a`; `19` |
| Personal site | `cd ~/Documents/personal-site && git branch --show-current && git status --short && git fetch -q origin && git rev-parse HEAD origin/main; cd - >/dev/null` | `main`; no status lines; both `a6423b0f0c3741c55286a465dae64dc6de9f8c86` |

If the personal site has later commits or local changes: stop and report; do not overwrite them.

## Files
All in `~/Documents/personal-site`:
- Modify (replaced whole from `docs/steps/M2d-files/`): `README.md`, `app/globals.css`, `app/icon.svg`, `app/layout.tsx`, `app/not-found.tsx`, `app/page.tsx`, `components/CourseList.tsx`, `components/Icons.tsx`, `components/ProjectList.tsx`, `components/RuledList.tsx`, `components/SectionNav.tsx`, `components/SpotifyCard.tsx`, `content/about.ts`, `content/content.test.ts`, `lib/active-section.ts`, `lib/active-section.test.ts`, `lib/palette.ts`, `lib/palette.test.ts`.
- Create: `components/ProfileCard.tsx`.
- Delete (`git rm`): `components/Sidebar.tsx`, `components/LinkButtons.tsx`.
- Must not touch: every other file there, and every file of this repo (`/done` still ticks `PROJECT.md` and updates `STATUS.md`).

## Steps
1. Run "Before you start".
2. From this repo's root:
   ```bash
   SRC="$PWD/docs/steps/M2d-files"; DEST="$HOME/Documents/personal-site"
   (cd "$SRC" && find . -type f -name '*.txt' | while read -r f; do mkdir -p "$DEST/$(dirname "$f")"; cp "$f" "$DEST/${f%.txt}"; done)
   git -C "$DEST" rm -q components/Sidebar.tsx components/LinkButtons.tsx
   ```
3. In `~/Documents/personal-site`, run checks 1-4 (`rm -rf .next` before the build; do not run the build beside `npm run check`, both write `.next`).
4. `preview_start` name `personal` (port 3011), show the pane (`mcp__ccd_view__show_pane`, `preview`), run checks 5-7, reset the viewport to `desktop`.
5. Run check 8, set the status file, report. Leave the server running and show the page: the user judges the look before `/done`. "Look at this yourself" gives http://localhost:3011.

## Specifications (decided, D113; do not re-decide)
- Colours: page `#F4F4F4`, cards `#FFFFFF`, text and filled button `#0F172A` (hover `#1E293B`), secondary text `#64748B` on cards only, dividers `#E2E8F0`, cyan `#22D3EE` only as the 3 px bar on the current section and as text selection. Light only. Focus ring navy.
- Type: Newsreader for the name and section headings, IBM Plex Sans for everything else; no monospace.
- Column 45rem wide, centred, content aligned left. Cards: 14px corners, thin border, faint shadow. Projects are one card each, opening in place.
- Top card: round photo, name, lede, Resume as the one filled button, LinkedIn, GitHub and email as icons with a screen-reader name and a tooltip (Phosphor outlines, inlined). The links also stand in words under "Resume and links".
- Section menu: from 1024 px a slim card fixed left of the column; below that a row stuck to the top. `aria-current="location"`, heavier text and the cyan bar mark the current section. The reading line is 30% down the window and slides to the bottom over the last window of scrolling (`readingLine`), so short last sections are marked; a clicked section stays marked until the reader scrolls.
- Reading (`content/about.ts`): Berkshire Hathaway shareholder letters (linked), Amazon shareholder letters (no link), then slots `reading-1` to `reading-3` with title `PLACEHOLDER`, hidden until filled. The existing rows stay. Do not fill the slots or the Courses slots.

## Pitfalls
- Do not edit the stored files or a test to make a check pass (CLAUDE.md).
- `next start` serves the build it started with: rebuild before `preview_start`; stop only a server you started.
- Do not commit or push in the personal site: that is `/done`.

## Done when
Checks 1-7 in `~/Documents/personal-site`, 8 here.

| # | Check | Command or action | Expected |
|---|---|---|---|
| 1 | Files as briefed | `shasum -a 256 -c /Users/dhruvtantia/Documents/stats-playground/docs/steps/M2d-files/SHA256SUMS \| grep -vc ': OK$'; git status --short \| cut -c1-2 \| sort \| uniq -c; git diff --quiet HEAD -- package.json package-lock.json public content/projects.ts content/papers.ts lib/links.ts && echo untouched` | `0`; 18 ` M`, 1 `??`, 2 `D `; `untouched` |
| 2 | All checks | `npm run check` | exit 0; 6 files, 42 tests |
| 3 | Build | `rm -rf .next && npm run build` | exit 0; `/`, `/_not-found`, `/icon.svg`, all `○` |
| 4 | Built page | `H=.next/server/app/index.html; grep -c PLACEHOLDER $H; for p in 'data-testid="project"' 'data-testid="courses"' 'target="_blank"' 'download="Dhruv-Tantia-resume.pdf"' 'id="projects"'; do grep -o "$p" $H \| wc -l; done; grep -o 'name="theme-color" content="[^"]*"' $H` | `0`; `4`, `0`, `10`, `2`, `1`; `content="#F4F4F4"` |
| 5 | Desktop, 1440 x 900 | Load the page, run `docs/steps/M2d-check.js.txt` with `javascript_tool`; console errors; screenshots of the top and of Projects with the first one open | `navs` 1; `seen` none, About, Projects, Courses, Reading, Links; `clicked` About, Projects, Courses, Reading, Links; `small` empty; `overflow` at most 0; no errors; white cards on light gray, menu left of the column |
| 6 | Phone, 375 x 812 | Same after `resize_window` `mobile` and a reload | same, with `navTop` 0; photo, name, line, Resume, three icons in one row |
| 7 | Links and keyboard | `target`, `rel`, `download` of the links in `header`; Tab from a fresh load reads `Skip to content`, Enter moves focus to `main` | Resume downloads, no `target`; the others `_blank`, `noopener noreferrer`; as described |
| 8 | This repo unchanged | `git status --short` | empty before the status file is set |

## Approval (`/done`) for this step
In addition to WORKFLOW "Approving":
1. In `~/Documents/personal-site`, re-run checks 1-4. Stop the preview server first if this session started it.
2. `git add` the 19 paths in `SHA256SUMS` by name (the deletions are already staged); nothing else may be unstaged or untracked.
3. Commit `Light card layout, round photo, icon links, slim section menu, more reading (Stats Playground step M2d)`; `git push origin main`.
4. Live check, once Vercel reports `success` for the commit (`curl -s https://api.github.com/repos/dhruvtantia/personal-site/commits/<hash>/status`; look again after 30 s, at most 5 times): the production URL answers 200 with `content="#F4F4F4"`, 0 `PLACEHOLDER`, 1 `id="projects"`; `/resume.pdf` has SHA-256 `0a03dcf1314c8139b129eb8eccfa479cfa80cf0e4138bd3a15db51f70eaf8c45`. If it is still deploying, say so.

## Record
- Personal site light layout commit `<hash>`, and the live check's result.

## Commit message
`M2d: personal site light card layout (replaces the dark redesign), more reading; built and checked locally, pushed to production at approval`
