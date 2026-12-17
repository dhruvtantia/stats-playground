# E2d. The maker's photo on About, and a title for an unknown tool's 404

Executor: Sonnet (`/go`)
Depends on: J3. Branch `phase-e2c` (stay on it; merge to `main` only on the user's word, D46). Runs while E2 waits for U6, as J1-J3 did (D102).
User actions during this step: none.
Approvals already given: the user, 17 Dec 2026, in chat: (1) use their graduation photo as the About picture, supplied in chat (D102); (2) fix J2-02, the missing title on the 404 for an unknown `/lab/<slug>` (D103). No new dependency, no download: the photo is processed with macOS `sips` only.

## Goal
`/about` shows the maker's own photo (`public/portrait.jpg`, 800 x 1000, head and shoulders) in place of the placeholder drawing, through the one-line swap E2b prepared. An unknown tool URL such as `/lab/nope` still answers 404 with `noindex`, and its tab title now reads "Page not found · Stats Playground", like `/nope`. Nothing else changes: the eight tool pages keep their titles, the sitemap and share images are untouched, and `public/portrait.svg` stays because `scripts/smoke.sh` checks it.

## What was measured at briefing (scratch copy of HEAD 726eb8c, Next 16.5.1, sips-316)
- **Source photo**: `/private/tmp/claude-501/-Users-dhruvtantia-Documents-stats-playground/a81f4186-271e-4108-8ab4-8f63c7c7a7cd/images/1.webp`, WebP 1086 x 1448, sRGB, no camera or GPS metadata (`sips -g all` lists none; no `Exif`, `GPS` or `iPhone` bytes). The person stands centred: hair top near y 365, chin near y 575, face centre near x 530, shoulders (maroon hood) y 620-700; the "WATERLOO" line of the backdrop ends near y 300.
- **Crop box** (pixels of the 1086 x 1448 source): **x 290-770, y 305-905** (480 x 600, exactly 4:5). Why: centred on the face (290 + 240 = 530); the top edge sits just under the black "WATERLOO" line, so no half-cut letters show, while the hair keeps about 60 px (10%) of headroom; the bottom edge is at mid-chest, so head, hood and shoulders fill the frame and only the top of the bouquet shows. The face is about 210 of 600 px tall (35%), about 84 px of the 240 px box, so it reads clearly at 192 x 240. A first try at y 290 showed half-cut "WATERLOO" letters along the top and was rejected. Checked by eye at full size and at 192 x 240.
- **Output**: 800 x 1000 JPEG, 121,502 bytes, SHA-256 `158667fd16227ba8044f349fc8e7894b5e615085bd2707c7a722a899e7b3fd47`, identical on two separate runs of the commands in step 2 (sips output is deterministic here). Its only metadata: a JFIF header, a 64-byte Exif block holding just the pixel size (800, 1000; bytes `ffe10040` at offset 20), and the sRGB profile. `sips` reports make, model and creation date as `<nil>`; no `GPS`, `Apple`, `iPhone`, `Make` or `Model` bytes.
- **References to the placeholder** (`grep -rn "portrait" app components content lib public scripts tools next.config.ts`): `scripts/smoke.sh` lines 7 and 83 check `/portrait.svg` for 200, so **`public/portrait.svg` stays** (removing it would fail the smoke script). Two doc comments in `content/about.ts` (lines 19, 28) mention it as the placeholder; they stay true and are not edited. `app/about/page.tsx` reads only `about.portrait`. No share image, sitemap, home or Projects page references the portrait (the J2 grep and `app/**/opengraph-image.tsx` checked).
- **`content/content.test.ts` needs no change**: its portrait test (lines 63-67) accepts `/portrait.jpg` by its pattern `^\/[a-z0-9-]+\.(svg|jpg|jpeg|png|webp)$`, checks the file exists via `hrefProblem`, and checks the alt is non-empty. No test hard-codes `portrait.svg`. The `[PLACEHOLDER]` test passes: the new alt `Dhruv Tantia` has no marker, and `aboutLaunchReady` stays `true`. `npm run check`: 34 files, 1111 tests, exit 0.
- **On the scratch `next start` build**: `/about` renders `<img alt="Dhruv Tantia" width="192" height="240" ... srcSet="/_next/image?url=%2Fportrait.jpg&w=256&q=75 1x, /_next/image?url=%2Fportrait.jpg&w=384&q=75 2x">`; `/portrait.jpg` and `/_next/image?url=%2Fportrait.jpg&w=384&q=75` answer `200 image/jpeg`. Built-in browser at 375 x 812 and 1280 x 800: box 192 x 240, `object-fit: cover`, no horizontal overflow (scroll width equals client width), image decodes. Note: the `<img>`'s own `naturalWidth` is the density-corrected size of the variant Next serves (it read 192 at both widths, from the 384 px variant at DPR 2), not 800; the 800 x 1000 file is checked separately with `new Image()` (check 6).
- **The 404 title**: with the one-line change, `/lab/<unknown>` still answers 404 on the first request (J1 kept), `noindex` is still there, and the browser's `document.title` is `Page not found · Stats Playground`. **The HTML does not contain a `<title>` element** for this route: under `ensureStatic = 'navigation'` the 404 is served as an error shell (`<html id="__next_error__">`) whose head holds only `noindex`, and the title arrives in the React payload, which sets it on load. So a curl `<title>` grep finds nothing, before and after the change; check 4 greps the payload and check 7 reads `document.title` in the browser. `/nope` does have an HTML `<title>`; that page is unchanged. The eight tool titles are unchanged, and `bash scripts/smoke.sh http://localhost:<port>` passes 18 of 18.

## Before you start
| Check | Command | Expected |
|---|---|---|
| Branch | `git branch --show-current` | `phase-e2c` |
| J3 done, E2 still open | `grep -c '^- \[x\] \*\*J3\*\*' PROJECT.md; grep -c '^- \[ \] \*\*E2\*\*' PROJECT.md` | `1`, `1` |
| Clean tree, pushed | `git status --short; git fetch origin && git rev-parse HEAD origin/phase-e2c` | no status output; the two hashes are equal |
| Files as briefed | `shasum -a 256 'app/lab/[slug]/page.tsx' content/about.ts content/content.test.ts docs/steps/J2.md` | `b8e02b91e5188037e9e349f299a7e23d8100b8280d6669687d171041d5c372d9`, `473a748c1b864779738822a135d341f64348ec52682fafe41902edefb6f4f426`, `55c57b0243bff8784d407d99154b8ea7f96e2903f8c418cf557e210672ff7c3e`, `a597c8afebb51927f865d01f04b2e00d0679e26a6495c7852d63caad3212955f` |
| No photo yet | `ls public/` | `portrait.svg`, `resume.pdf` (no `portrait.jpg`) |
| Source photo present and unchanged | `shasum -a 256 '/private/tmp/claude-501/-Users-dhruvtantia-Documents-stats-playground/a81f4186-271e-4108-8ab4-8f63c7c7a7cd/images/1.webp'` | `0755cf7f5296867900b02d3ece4de2b3cced07a70bcea894f5afb5d6acc46aad`. If the file is missing (a reboot clears `/private/tmp`) or the hash differs: stop, set `waiting-for-input`, and ask the user to paste the graduation photo again; do not use any other picture |
| Tool present | `sips --version` | `sips-316` (another version: carry on, but check 1's JPEG hash may differ; then check 2's size, metadata and look decide, and say so) |
| Checks green | `npm run check` | exit 0; Vitest 34 files, 1111 tests |

## Files
- Create: `public/portrait.jpg` (from the source photo by the commands in step 2; never edit the source in place).
- Modify: `content/about.ts` (one line), `app/lab/[slug]/page.tsx` (one line), `docs/steps/J2.md` (two lines: J2-02 marked fixed in E2d).
- Keep: `public/portrait.svg` (checked by `scripts/smoke.sh`, line 83). `content/content.test.ts` (no change needed, see "What was measured").
- Must not touch: every other file, in particular `app/about/page.tsx`, `scripts/smoke.sh`, `package.json`, `next.config.ts`, `app/not-found.tsx`, every test, every share-image route. Do not add an `images` block to `next.config.ts`. (`/done` still ticks `PROJECT.md` and updates `docs/steps/STATUS.md`.)

## Steps
1. Run "Before you start".
2. Make the photo. `T` is a new folder in your session scratchpad (not the repo, not the source folder):
   ```bash
   T="<your scratchpad>/e2d"; mkdir -p "$T"
   cp '/private/tmp/claude-501/-Users-dhruvtantia-Documents-stats-playground/a81f4186-271e-4108-8ab4-8f63c7c7a7cd/images/1.webp' "$T/src.webp"
   sips -s format jpeg "$T/src.webp" --out "$T/full.jpg"
   sips -c 600 480 --cropOffset 305 290 "$T/full.jpg"
   sips -z 1000 800 "$T/full.jpg" --out public/portrait.jpg
   ```
   `sips -c` takes height then width, `--cropOffset` takes y then x, `-z` takes height then width. The crop edits `$T/full.jpg` (a copy) in place; the source is only read by `cp`.
3. Run checks 1 and 2. Open `public/portrait.jpg` and look at it: head and shoulders, face centred, no half-cut letters along the top edge. If it does not look like that, stop and report (WORKFLOW rule 3); do not choose another crop.
4. Apply the diff below (`git apply` from a file holding exactly the block between the fences).
5. `npm run check`, then `npm run build`.
6. Start `npx next start -p 3001` in the background **after** the build and run check 4 with no other request first. Then checks 5, 6, 7 and 8. Stop the server afterwards (`pkill -f "next start -p 3001"`).
7. Run checks 9-11.

## Specifications

### Decisions already made (do not re-decide)
- Crop box x 290-770, y 305-905 of the source, then 800 x 1000; JPEG at sips' default quality (D102). No sharpening, colour change or other edit.
- Alt text exactly `Dhruv Tantia` (E2b's instruction: the maker's name; the page around it already says who he is).
- `public/portrait.svg` stays; `scripts/smoke.sh` keeps checking it. Pointing the smoke script at `/portrait.jpg` is not part of E2d.
- The 404 title is exactly the string `'Page not found'` (the root layout's template adds ` · Stats Playground`, as for `/nope`). No `description` and no `robots` field are added: the not-found page already sets `noindex` (D103).
- `ensureStatic = 'navigation'` (J1, D99) stays exactly as it is.

### The diff
After it: `app/lab/[slug]/page.tsx` SHA-256 `a1f40ce7c5fcf270a97ca4e8f5e92f54124d28c4140566821e488ff3d5283f59`, `content/about.ts` `4fefac246028c7b171350a46d5445444823ce10721b195613d9be0c3b010817b`, `docs/steps/J2.md` `6c88e46b1422e7a5621751987c342b5ec6a0e5a5751a5482ac71327e66ddc375`.
````diff
diff --git a/app/lab/[slug]/page.tsx b/app/lab/[slug]/page.tsx
--- a/app/lab/[slug]/page.tsx
+++ b/app/lab/[slug]/page.tsx
@@ -13,7 +13,7 @@ export function generateStaticParams() {
 export async function generateMetadata({ params }: PageProps<'/lab/[slug]'>): Promise<Metadata> {
   const { slug } = await params
   const tool = getTool(slug)
-  return tool ? { title: tool.title, description: tool.summary } : {}
+  return tool ? { title: tool.title, description: tool.summary } : { title: 'Page not found' }
 }
 
 export default async function ToolPage({ params }: PageProps<'/lab/[slug]'>) {
diff --git a/content/about.ts b/content/about.ts
--- a/content/about.ts
+++ b/content/about.ts
@@ -44,7 +44,7 @@ export const aboutLaunchReady = true
 // Drafted 15 Dec 2026 from the maker's resume and personal brand playbook (Q15); email and resume PDF approved for publishing 15 Dec 2026.
 export const about: About = {
   name: 'Dhruv Tantia',
-  portrait: { src: '/portrait.svg', alt: 'Placeholder where a photo of Dhruv Tantia will go' },
+  portrait: { src: '/portrait.jpg', alt: 'Dhruv Tantia' },
   homeLine: 'Made by Dhruv Tantia, a statistics and risk graduate who would rather show you the distribution than quote you the average.',
   intro: [
     "I'm Dhruv. I studied statistics and financial risk management at the University of Waterloo, then spent three work terms watching institutions price risk from the inside: pricing models at Gore Mutual, loss reserve forecasts at Reinsurance Management Associates, and credit rating models at Canada Life.",
diff --git a/docs/steps/J2.md b/docs/steps/J2.md
--- a/docs/steps/J2.md
+++ b/docs/steps/J2.md
@@ -129,7 +129,7 @@ Production build at HEAD 979441c (J1 included), `next start -p 3001`, built-in b
 | id | source | page | file:line | finding | decision | rule or reason |
 |---|---|---|---|---|---|---|
 | J2-01 | detector | /lab/confidence-intervals | tools/confidence-intervals (Assumptions: Sampling radios, Finite population correction) | `low-contrast` 3.3:1, text #848788 on #f2f4f3: ink at 50% opacity on a disabled control (the population is treated as infinite, so these are disabled) | not fixed | WCAG 1.4.3 exempts inactive (disabled) components; the 50% disabled look is the project-wide control pattern |
-| J2-02 | matrix | /lab/<unknown> | app/lab/[slug]/page.tsx:15-18 | `generateMetadata` returns `{}` for an unknown slug, so the 404 has no page-specific title (tab shows "Stats Playground", not "Page not found"); `/nope` has "Page not found". Status 404 and noindex are right | not fixed | no written rule broken (noindex 404, title is copy, a choice for the user); a one-line fix if wanted: return `{ title: 'Page not found' }` when `tool` is undefined |
+| J2-02 | matrix | /lab/<unknown> | app/lab/[slug]/page.tsx:15-18 | `generateMetadata` returns `{}` for an unknown slug, so the 404 has no page-specific title (tab shows "Stats Playground", not "Page not found"); `/nope` has "Page not found". Status 404 and noindex are right | fixed in E2d | the user chose the fix (17 Dec 2026): `generateMetadata` returns `{ title: 'Page not found' }` when `tool` is undefined (D103) |
 | J2-03 | matrix | /, /lab/monte-carlo | components/home, tool explainer | inline prose links ("More on the About page", "MCMC tool") are 18 px high | not fixed | inline text links are exempt (WCAG 2.5.8); no control is under 44 px |
 | J2-04 | detector | tool pages, /about | n/a | `line-length` and `straggler` advisories | not fixed | decided at briefing (62ch prose, DESIGN.md wins) |
 
@@ -151,4 +151,4 @@ No fixes applied; no site file changed.
 | 11 | pass | only `docs/steps/J2.md` and `docs/steps/STATUS.md` changed; `.impeccable/` holds only the tracked `design.json` |
 | 12 | pass | `origin/main` still 32e81b11e64470d653e50f5988980558f9ef98c7 |
 
-Unverified: real-phone look (E2's U6); the 404 title (J2-02) is a copy choice left to the user.
+Unverified: real-phone look (E2's U6). The 404 title (J2-02) was fixed later, in E2d.
````

### Server checks (checks 4, 5, 8; server from step 6)
```bash
# check 4: unknown tool, fresh server: status, noindex, title in the payload
for u in /lab/nope /lab/nope /lab/no-such-tool; do printf "%s " $u; curl -s -o /dev/null -w "%{http_code}\n" localhost:3001$u; done
curl -s localhost:3001/lab/qq1 | grep -o 'name="robots" content="[^"]*'
curl -s localhost:3001/lab/qq1 | grep -cF '\"title\",\"0\",{\"children\":\"Page not found · Stats Playground\"'
# check 5: the eight tool titles and /nope
for s in confidence-intervals central-limit-theorem distribution-explorer power-and-sample-size monte-carlo mcmc gradient-descent bias-variance; do printf "%s " $s; curl -s localhost:3001/lab/$s | grep -o '<title>[^<]*'; done
curl -s localhost:3001/nope | grep -o '<title>[^<]*'
# check 8: the photo is served, About uses it, no other page or share image does
curl -s localhost:3001/about | grep -o '<img[^>]*>'
for u in /portrait.jpg '/_next/image?url=%2Fportrait.jpg&w=384&q=75' /portrait.svg; do printf "%s " "$u"; curl -s -o /dev/null -w "%{http_code} %{content_type}\n" "localhost:3001$u"; done
for u in / /lab /projects /lab/mcmc /nope; do printf "%s " $u; curl -s localhost:3001$u | grep -c 'portrait'; done
grep -rln "portrait" app --include=opengraph-image.tsx; echo "og refs: $?"
```

### Browser checks (checks 6, 7; built-in browser on the step 6 server)
- Check 6, `/about`: `resize_window` preset `mobile` (375 x 812), open `http://localhost:3001/about`, run:
  ```js
  const i = document.querySelector('main img'); await i.decode(); const o = new Image(); o.src = '/portrait.jpg'; await o.decode(); const r = i.getBoundingClientRect();
  ({ scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, box: [r.width, r.height], natural: [i.naturalWidth, i.naturalHeight], alt: i.alt, current: i.currentSrc, fit: getComputedStyle(i).objectFit, file: [o.naturalWidth, o.naturalHeight], placeholder: document.body.innerText.includes('[PLACEHOLDER]') })
  ```
  Take a screenshot. Then `resize_window` width 1280 height 800, reload, run the same script, screenshot. Then `resize_window` preset `desktop`.
- Check 7, unknown tool: open `http://localhost:3001/lab/qq3`, wait about a second, run `({ title: document.title, h1: document.querySelector('h1')?.textContent, robots: document.querySelector('meta[name=robots]')?.content })`.

## Pitfalls
- **Never write to the source photo** or its folder. Every `sips` call that edits in place runs on `$T/full.jpg`. Do not use `sips -s format jpeg` without `--out` (it would rewrite its input).
- **sips argument order** is height before width and y before x. Swapped values give a 600 x 480 landscape crop or the wrong area; check 1's hash and size catch it.
- **The 404 page has no HTML `<title>`** (see "What was measured"): a `grep '<title>'` on `/lab/nope` returns nothing before and after the change. That is how the J1 error shell works, not a failure of this step. The title is checked in the payload (check 4) and in the browser (check 7).
- **First request on a fresh server** for check 4 (J1's rule): restart `next start` if anything requested an unknown slug first.
- **`naturalWidth` of the page's `<img>` is not 800**: Next serves a 256 or 384 px variant and the browser reports it density-corrected (192 at DPR 2). The 800 x 1000 file is checked through `new Image()`, the `file` field.
- Do not delete `public/portrait.svg`, edit the doc comments in `content/about.ts`, or touch `scripts/smoke.sh`.
- On macOS, do not test case variants of real slugs (J1 pitfall).

## Done when
| # | Check | Command or action | Expected |
|---|---|---|---|
| 1 | Photo as briefed | `shasum -a 256 public/portrait.jpg; sips -g pixelWidth -g pixelHeight -g format public/portrait.jpg; stat -f %z public/portrait.jpg` | `158667fd16227ba8044f349fc8e7894b5e615085bd2707c7a722a899e7b3fd47`; `pixelWidth: 800`, `pixelHeight: 1000`, `format: jpeg`; `121502` (under 1,048,576) |
| 2 | No location or camera metadata | `LC_ALL=C grep -a -o -E 'GPS\|Apple\|iPhone\|Make\|Model' public/portrait.jpg \| wc -l; sips -g make -g model -g creation public/portrait.jpg; xxd -s 20 -l 4 -p public/portrait.jpg` | `0`; `make: <nil>`, `model: <nil>`, `creation: <nil>`; `ffe10040` (the Exif block is 64 bytes: pixel size only) |
| 3 | Files verbatim, whole project | `shasum -a 256 'app/lab/[slug]/page.tsx' content/about.ts docs/steps/J2.md`; `npm run check`; `npm run build` | the three hashes in "The diff", in that order; check exit 0, Vitest 34 files, 1111 tests (unchanged); build exit 0 with the same route list as J1 (`◐ /lab/[slug]`, `○ /lab/confidence-intervals`, `○ /lab/central-limit-theorem`, `○ [+6 more paths]`, `○ /about`) |
| 4 | Unknown tool: 404, noindex, title | check 4 block | `/lab/nope 404`, `/lab/nope 404`, `/lab/no-such-tool 404`; `name="robots" content="noindex`; `1` |
| 5 | Tool titles unchanged | check 5 block | each line is `<slug> <title>` followed by ` · Stats Playground`: `What does a 95% confidence interval promise?`, `When does the mean of a sample look normal?`, `What do the parameters of a distribution do to its shape?`, `How many observations does a study need?`, `How can random darts measure an area?`, `How do you sample from a distribution you cannot draw from directly?`, `How does gradient descent find the bottom of a loss?`, `Why does a model that fits its data perfectly predict badly?`; then `<title>Page not found · Stats Playground` for `/nope` |
| 6 | About at 375px and desktop | browser check 6 | both widths: `scrollW` equals `clientW` (375, then 1280); `box` `[192, 240]`; `natural` both above 0; `alt` `Dhruv Tantia`; `current` contains `/_next/image?url=%2Fportrait.jpg`; `fit` `cover`; `file` `[800, 1000]`; `placeholder` `false`. Screenshots: the photo (head and shoulders, face readable) under the "About" heading, text not overlapping it |
| 7 | Unknown tool in the browser | browser check 7 | `title` `Page not found · Stats Playground`, `h1` `Page not found`, `robots` `noindex` |
| 8 | Photo served, used only on About | check 8 block | the About `<img>` has `alt="Dhruv Tantia"`, `width="192" height="240"` and `srcSet` with `/_next/image?url=%2Fportrait.jpg&amp;w=256&amp;q=75 1x` and `...w=384&amp;q=75 2x`; `/portrait.jpg 200 image/jpeg`, `/_next/image?... 200 image/jpeg`, `/portrait.svg 200 image/svg+xml`; `/ 0`, `/lab 0`, `/projects 0`, `/lab/mcmc 0`, `/nope 0`; no file listed and `og refs: 1` |
| 9 | Smoke script, local build | on the step 6 server (no restart needed): `bash scripts/smoke.sh http://localhost:3001; echo "exit $?"`; then stop the server | `18 checks, 0 failed (base http://localhost:3001, sitemap host https://stats-playground-woad.vercel.app)`; `exit 0` (`/portrait.svg: 200` among the `ok` lines) |
| 10 | Placeholder kept | `ls public/` | `portrait.jpg`, `portrait.svg`, `resume.pdf` |
| 11 | Only listed files | `git status --short` | ` M app/lab/[slug]/page.tsx`, ` M content/about.ts`, ` M docs/steps/J2.md`, `?? public/portrait.jpg` |

## Record
Into `PROJECT.md` section 7 "Recorded values" at `/done`: "Recorded in E2d (<date>): `/about` shows the maker's photo, `public/portrait.jpg` (800 x 1000, 121,502 bytes, SHA-256 158667fd..., no GPS or camera metadata), cropped from the user's graduation photo at x 290-770, y 305-905; `public/portrait.svg` kept for `scripts/smoke.sh`. J2-02 fixed: `/lab/<unknown>` has the title 'Page not found · Stats Playground' (404 and noindex unchanged). Live on the production URL only after `phase-e2c` is merged to `main` (D46). E2 still waits for U6."

## Commit message
`E2d: maker's photo on About (public/portrait.jpg, crop from the graduation photo, no metadata) and a 'Page not found' title for unknown /lab/<slug>`
