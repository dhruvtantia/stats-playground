# E2b. Placeholder portrait on About

Executor: Sonnet (`/go`)
Depends on: D1 (About page). Runs while E2 waits on the user's launch items; E2b does not wait for E2.
User actions during this step: none. Later, when the user has a photo: the swap in "How the user replaces the placeholder" (no step needed).
Approvals already given: the user asked for a placeholder portrait, 16 Dec 2026 (D96). Branch `phase-e2` (stay on it); merge to `main` only on the user's word (D46). No new dependency: `next/image` ships with next 16.5.1.

## Goal
The About page shows a portrait box under the title: for now a neutral placeholder drawing (white panel, grey head-and-shoulders shape, the words "Photo to come") that is clearly not a photo. Its file and alt text live in one typed field, `about.portrait`, so the user swaps in a real photo by dropping one file into `public/` and changing one line. Fixed 192 x 240 px box, so nothing shifts when the image loads. A content test keeps the field honest (file exists, alt text present).

## Before you start
| Check | Command | Expected |
|---|---|---|
| Branch | `git branch --show-current` | `phase-e2` |
| Clean tree | `git status --short` | empty |
| Files as briefed | `shasum -a 256 content/about.ts app/about/page.tsx content/content.test.ts` | `acab932535c042f61cdf9596df81c7d2b85b282967a360d89328d27f40f5c0de`, `990aab7ade598c6fb62d5fd67caad9771b6a5a01ebcc48dfc22bc4109e02f711`, `a6c7eb66948d5220b73978a40e49c0f1c13543ded4d6bb837c174d9011f2d952` |
| No portrait yet | `ls public/portrait.* 2>&1 \| grep -c "No such"` | `1` |
| Checks green | `npm run check` | exit 0; Vitest 34 files, 1110 tests |

## Files
- Create: `public/portrait.svg`.
- Modify: `content/about.ts`, `app/about/page.tsx`, `content/content.test.ts` (one new test; no existing test changes).
- Must not touch: every other file. In particular no token, no `next.config.ts` change (no `images` config is needed: `next/image` serves `.svg` unoptimized by itself and optimizes a `.jpg` with its defaults, measured at briefing), no other page. (`/done` still ticks `PROJECT.md` and updates `docs/steps/STATUS.md`.)

## Steps
1. Create `public/portrait.svg` with exactly the contents below (one line, ends with one newline).
2. Apply the diff below (`git apply` from a file holding exactly the block between the fences).
3. Run `npm run check`, then `npm run build`.
4. Start the dev server (`preview_start` name `dev`) and run checks 5-7. Reset the viewport to `desktop` and stop the server.

## Specifications

### Decisions already made (do not re-decide)
- **Look:** Surface (#FFFFFF) panel, Hairline (#DCE1E0) head and shoulders, "Photo to come" in Graphite (#5B6670, 5.7:1 on Surface) in a system sans (an SVG loaded as `<img>` cannot use the page's web fonts). No photo, no stock image, no gradient, no shadow, square corners (DESIGN.md "Elevation" and the figure-frame rule). The box has a 1px Hairline border (a decorative rule, allowed) on a Surface fill, so a real photo gets the same frame.
- **Size and place:** 192 x 240 CSS px (4:5), left-aligned under the h1, 24px above it (`mt-6`); the intro's first paragraph keeps its `mt-4`. Same size at 375px and desktop (fits the 343px mobile column; measured). `width`/`height` attributes plus `h-60 w-48` reserve the box before load: no layout shift. `object-cover` crops a photo of another ratio to the box.
- **Element:** `next/image` `Image` with `loading="eager"` (it is above the fold; not `preload`, which adds a head link on a small image). For `/portrait.svg` Next renders a plain `src` (unoptimized); for a `.jpg` it renders `/_next/image` 1x/2x `srcSet` at 256 and 384 widths (measured at briefing with a scratch JPEG, HTTP 200 `image/jpeg`).
- **Alt text:** placeholder: "Placeholder where a photo of Dhruv Tantia will go" (says what is there now). Real photo: "Dhruv Tantia". The alt must not contain the literal `[PLACEHOLDER]`: `aboutLaunchReady` is `true` and the D62 gate test would fail (the placeholder image is a deliberate exception, D96).
- **One line:** the whole field is written on one line in `content/about.ts`, so the swap is one file plus one line.

### `public/portrait.svg`
SHA-256 `9a4685b2c13f0f8fe4b89d51560537e236637300c0c058fbc7e7ec36f73edafd`
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="192" height="240" viewBox="0 0 192 240"><rect width="192" height="240" fill="#FFFFFF"/><text x="96" y="36" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="14" fill="#5B6670">Photo to come</text><circle cx="96" cy="112" r="32" fill="#DCE1E0"/><path d="M40 240c0-38 25-62 56-62s56 24 56 62z" fill="#DCE1E0"/></svg>
```

### Edits to existing files
After the edits: `content/about.ts` `473a748c1b864779738822a135d341f64348ec52682fafe41902edefb6f4f426`, `app/about/page.tsx` `be242e6045ddacbadbb1ff5301a9bc1054e34bb4e11196c5949d3e162acf1360`, `content/content.test.ts` `55c57b0243bff8784d407d99154b8ea7f96e2903f8c418cf557e210672ff7c3e`.
````diff
diff --git a/app/about/page.tsx b/app/about/page.tsx
index 8eac946..cc365e4 100644
--- a/app/about/page.tsx
+++ b/app/about/page.tsx
@@ -1,4 +1,5 @@
 import type { Metadata } from 'next'
+import Image from 'next/image'
 import type { ReactNode } from 'react'
 import { RuledList } from '@/components/layout/RuledList'
 import { about } from '@/content/about'
@@ -27,6 +28,14 @@ export default function AboutPage() {
       {/* Reading mode: Newsreader 18px, line-height 1.65, 62ch column (DESIGN_PLAN "About page"). */}
       <div className="prose-read">
         <h1 className="font-sans text-h2 font-semibold">About</h1>
+        <Image
+          src={about.portrait.src}
+          alt={about.portrait.alt}
+          width={192}
+          height={240}
+          loading="eager"
+          className="mt-6 block h-60 w-48 border border-hairline bg-surface object-cover"
+        />
         {about.intro.map((paragraph, i) => (
           <p key={i} className="mt-4">{paragraph}</p>
         ))}
diff --git a/content/about.ts b/content/about.ts
index 548e1e7..a131a2c 100644
--- a/content/about.ts
+++ b/content/about.ts
@@ -15,9 +15,18 @@ export type AboutLink = {
   href: string
 }
 
+export type AboutPortrait = {
+  /** A file in public/: '/portrait.svg' (the placeholder) or the real photo, e.g. '/portrait.jpg'. Shown at 192 x 240 px (4:5). */
+  src: string
+  /** What the picture shows. For the real photo, the maker's name. */
+  alt: string
+}
+
 export type About = {
   /** The maker's name as shown on the site (footer: "Made by <name>."). */
   name: string
+  /** Shown under the page title. To use a real photo: add public/portrait.jpg and change this one line (docs/steps/E2b.md). */
+  portrait: AboutPortrait
   /** One sentence for the home page: who made the site, in the maker's words. */
   homeLine: string
   /** First person, the maker's own words; one string per paragraph. */
@@ -35,6 +44,7 @@ export const aboutLaunchReady = true
 // Drafted 15 Dec 2026 from the maker's resume and personal brand playbook (Q15); email and resume PDF approved for publishing 15 Dec 2026.
 export const about: About = {
   name: 'Dhruv Tantia',
+  portrait: { src: '/portrait.svg', alt: 'Placeholder where a photo of Dhruv Tantia will go' },
   homeLine: 'Made by Dhruv Tantia, a statistics and risk graduate who would rather show you the distribution than quote you the average.',
   intro: [
     "I'm Dhruv. I studied statistics and financial risk management at the University of Waterloo, then spent three work terms watching institutions price risk from the inside: pricing models at Gore Mutual, loss reserve forecasts at Reinsurance Management Associates, and credit rating models at Canada Life.",
diff --git a/content/content.test.ts b/content/content.test.ts
index 16a7184..f68b3f1 100644
--- a/content/content.test.ts
+++ b/content/content.test.ts
@@ -60,6 +60,12 @@ describe('about content', () => {
     expect(about.links.map((l) => l.key)).toEqual(['resume', 'linkedin', 'github', 'email'])
   })
 
+  it('portrait is an image file in public/ with alt text', () => {
+    expect(about.portrait.src).toMatch(/^\/[a-z0-9-]+\.(svg|jpg|jpeg|png|webp)$/)
+    expect(hrefProblem(about.portrait.src)).toBeNull()
+    expect(about.portrait.alt.trim().length).toBeGreaterThan(0)
+  })
+
   it('every href is the placeholder or usable (no dead links)', () => {
     const hrefs = [...about.links.map((l) => l.href), ...[...about.reading, ...about.studied].flatMap((r) => (r.href ? [r.href] : []))]
     for (const href of hrefs) if (href !== PLACEHOLDER) expect(hrefProblem(href)).toBeNull()
````

## How the user replaces the placeholder (later; no step, no command needed)
1. Save the photo as **`public/portrait.jpg`**: JPEG, portrait 4:5, at least **800 x 1000 px** (shown at 192 x 240, so this covers 2x and 3x screens with room to spare), under 1 MB (Next resizes it; the original stays in the repo). Face roughly centred: `object-cover` crops the edges of any other ratio.
2. In `content/about.ts`, change the one line
   `  portrait: { src: '/portrait.svg', alt: 'Placeholder where a photo of Dhruv Tantia will go' },`
   to
   `  portrait: { src: '/portrait.jpg', alt: 'Dhruv Tantia' },`
3. Optional: delete `public/portrait.svg`.
4. `npm run check` (the portrait test fails if the file name and the line do not match), then commit and push. A `.png` or `.webp` also works: use that extension in both places.

Measured at briefing with a scratch 800 x 1000 JPEG: the content tests pass, the build succeeds, and `/about` serves the photo through `/_next/image` (200 `image/jpeg`). The scratch files were removed.

## Other launch blockers found in the repo
None that is code work. Checked at briefing on `phase-e2`: `public/resume.pdf` exists (1-page PDF, the About "Resume" link resolves, already enforced by the href test); `aboutLaunchReady` and `projectsLaunchReady` are both `true` with no `[PLACEHOLDER]` left in `app`, `components`, `content`, `lib` or `tools` outside tests; share images, icons, 404 page and dev-only `/dev` exist (E2 build part); `app/sitemap.ts` lists `/`, `/lab`, `/projects`, `/about` and every registry tool; every page has a title and description. What still blocks launch is the user's part of E2: U2 Lighthouse, U3 domain (Q11), U6 phone look and the word to merge. The soft 404 on unknown `/lab/*` URLs (D37) stays a noted risk, not a blocker.

## Pitfalls
- Do not use the literal `[PLACEHOLDER]` anywhere in the new field or the SVG (the launch gate test fails with `aboutLaunchReady` true).
- Do not add `images` settings to `next.config.ts`, `unoptimized`, `priority` or `preload`; do not set `dangerouslyAllowSVG`.
- Do not put the image in a `<figure>` with a caption, float it, or round its corners.
- The dev server may start on port 3001 if 3000 is busy; use the port `preview_start` reports.

## Done when
| # | Check | Command or action | Expected |
|---|---|---|---|
| 1 | Files verbatim | `shasum -a 256 public/portrait.svg content/about.ts app/about/page.tsx content/content.test.ts` | the four hashes above, in that order |
| 2 | Whole project | `npm run check` | exit 0; Vitest 34 files, 1111 tests |
| 3 | Launch gate still on | `grep -n "aboutLaunchReady = true" content/about.ts && npx vitest run content` | one line; content tests pass (16 tests) |
| 4 | Build | `npm run build` | exit 0; `/about` still in the route list |
| 5 | 375px | dev server, viewport `mobile`, open `/about`, wait 1.5 s, run `const i=document.querySelector('main img'); const r=i.getBoundingClientRect(); JSON.stringify({sw:document.documentElement.scrollWidth, alt:i.alt, w:r.width, h:r.height, nw:i.naturalWidth, x:r.left})` | `{"sw":375,"alt":"Placeholder where a photo of Dhruv Tantia will go","w":192,"h":240,"nw":192,"x":16}` (measured at briefing) |
| 6 | Desktop | viewport `desktop`, reload `/about`, same script | `sw` equals `innerWidth` (no horizontal overflow), `w` 192, `h` 240, `nw` 192, alt as above; screenshot shows the box under "About", left-aligned with the text |
| 7 | Console | `read_console_messages` with errors only | none |
| 8 | Rendered markup | `curl -s localhost:<port>/about \| grep -o '<img[^>]*>'` | one `<img>` with `alt="Placeholder where a photo of Dhruv Tantia will go"`, `width="192"`, `height="240"`, `loading="eager"`, `src="/portrait.svg"` |
| 9 | Only listed files | `git status --short` | ` M app/about/page.tsx`, ` M content/about.ts`, ` M content/content.test.ts`, `?? public/portrait.svg` |

How the placeholder looks is judged by eye from the screenshots: report it, `unverified` if only a human can judge.

## Record
Into `PROJECT.md` section 7 "Recorded values" at `/done`: "Recorded in E2b: placeholder portrait `public/portrait.svg` on `/about` (192 x 240, `about.portrait`); swap to a photo per docs/steps/E2b.md."

## Commit message
`E2b: placeholder portrait on About (public/portrait.svg, about.portrait field, content test), swappable for a photo in one file and one line`
