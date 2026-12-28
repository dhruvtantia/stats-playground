# Stats Playground: design plan (v1)

Claude Code should read it before touching any UI.

> **Status, 14 Dec 2026.** This is the original design brief. Where it differs from what is built, `PROJECT.md` section 7 wins, in particular: no Papers page or nav item yet (D34, D44: nav shows only pages that exist); `document`, not `init`, wrote `DESIGN.md` (D18); Minimalist UI and frontend-design are not used (D16); a text-safe red `missedText #C23B27` was added (D21). The built design record is `DESIGN.md`.
>
> **27 Dec 2026.** The site is dark only (D118), tool pages put controls beside the figure (D119), and the home page gets tool cards (D121). The light tokens, the "ruled index" home page and the square figure frame below are history.


## Brief

- Subject: interactive statistics and probability tools (confidence intervals, CLT, hypothesis tests, gradient descent), plus later a papers page and a projects page.
- Audience: students and self-learners who know the vocabulary but have never seen the idea move.
- Primary job: make one idea click by letting the visitor change a number and watch the picture respond.
- Surface modes (Impeccable): tool pages are Operate, explanations are Read, the home page is Experience (the live figure leads, chrome recedes).

## Skills: what each is for

| Skill | Use it for | Do not use it for |
|---|---|---|
| Impeccable | The main process: `shape`, then write PRODUCT.md and DESIGN.md (`init`), build, then `critique`, `polish`, `audit`. | Overriding this plan. The brief wins. |
| Vercel web-design-guidelines | A review pass on finished code, once per tool page. | Choosing the look. |
| UI UX Pro Max | Looking up chart types, color-blind-safe palettes, accessibility checks. Query one concern at a time. | Picking a style wholesale. |
| Minimalist UI | A reference only. It runs when called by name. Borrow: ultra-flat surfaces, no heavy shadows, no emoji, no AI copy clichés. | Its warm cream background, uppercase pill tags, bento cards. See conflicts below. |
| frontend-design (Anthropic) | The two-pass method: token plan, review against the brief, then code. | n/a |

Conflicts and decisions:
- Minimalist bans Lucide icons, and shadcn ships with Lucide. Use Phosphor (bold weight) throughout.
- Minimalist wants uppercase tracked tags and a warm bone background with a serif. That is the most common generated look. We use sentence case, and a cool paper ground.
- Home page lists tools as a plain ruled index, not a grid of identical cards.

## Tokens

Color (named, used by meaning, not decoration):
- Paper `#F2F4F3`, the page ground (cool, not cream)
- Surface `#FFFFFF`, the figure panel
- Ink `#15191C`, text and the true-mean line
- Graphite `#5B6670`, secondary text and axes
- Hairline `#DCE1E0`, rules and borders
- Captured `#0E7C74` (teal) and Missed `#CF3F2A` (red): only for data that did or did not capture the truth. Never used as brand color.
- Control `#2F5BEA`: sliders, focus ring, selected state. The only blue on the site.
- Callout fills: pale red `#FDEBEC` for "common misreading", pale green `#EDF3EC` for "correct reading".

Check contrast on every pair (4.5:1 for text). Never rely on color alone: missed intervals also get a heavier stroke and a cap mark.

Type:
- Reading: Newsreader (serif), 18px, line-height 1.65, measure 62ch.
- Interface, controls, readouts: IBM Plex Sans with `font-variant-numeric: tabular-nums` so live numbers do not jitter.
- Math: KaTeX.
- Scale: 14 / 16 / 18 / 24 / 36 / 56. Headings are sentence case, tight tracking, no single-word accent color.
- No uppercase labels. No eyebrow above every heading.

Shape and depth:
- Radius 6px on controls, 0 on the figure frame. No shadows. Structure comes from hairlines and spacing.

Motion:
- One orchestrated moment: on load the home figure starts raining intervals. Everything else moves only in response to a click or drag.
- Respect `prefers-reduced-motion`: show the end state and a Play button.

## Layout

Left-aligned. One column for prose (62ch), the figure runs wider than the prose.

```
Home
+--------------------------------------------------+
| Name                      Lab  Papers  Projects  |
|                                                  |
|  [ live interval figure, autoplaying, full width]|
|  Confidence intervals: what 95% really means     |
|  one-line promise, [Open the lab]                |
|--------------------------------------------------|
|  Confidence intervals       estimation      open |
|  Central limit theorem      distribution    open |
|  (ruled list, one row per tool)                  |
+--------------------------------------------------+

Tool page
+--------------------------------------------------+
| Title (a question, not a textbook heading)       |
| One sentence on what you will see                |
|--------------------------------------------------|
| controls strip: n | confidence | play +1 +1000 reset |
|--------------------------------------------------|
|  figure (SVG or canvas), true-mean line in ink   |
|--------------------------------------------------|
| readouts under the axes: captured / missed / %   |
|  vs promised 95%                                 |
|--------------------------------------------------|
| What you are seeing        (prose, 62ch)         |
| [Common misreading]  [Correct reading]           |
| The math (KaTeX)                                 |
| Try this: 3 prompts that change a slider         |
+--------------------------------------------------+
```

Memorable element (spend boldness here only): the interval figure. Every tool's picture is drawn like a textbook plate: thin axes, direct labels on the data, no legends where a label on the line will do.

## Principles

1. Show, then say. The figure comes before the definition.
2. Every tool names the common misconception and the correct reading.
3. Live numbers sit beside the picture, with the theoretical value next to the simulated one.
4. Copy is plain and specific. Buttons say what they do: "Add 1,000 samples", "Reset". No "Elevate", "Seamless", "Unleash".
5. Same vocabulary everywhere: a sample is a sample, an interval is an interval.
6. Quality floor: mobile-first (sliders usable by thumb, 44px targets), visible keyboard focus, labelled controls, reduced motion, no layout shift.

## Review against the brief (what changed from the first draft)

- First draft: warm bone ground, serif display, one muted accent. That is the most common generated look and says nothing about statistics. Changed to a cool paper ground where color carries meaning (captured vs missed).
- First draft: grid of tool cards on the home page. Changed to a ruled index so the live figure is the only large thing.
- First draft: scroll-reveal on every section. Removed. Motion answers input.

## Build order for Claude Code

1. Run Impeccable `shape` with this file, then `init` to write PRODUCT.md and DESIGN.md from it.
2. Scaffold: Next.js, TypeScript, Tailwind. Replace Lucide with Phosphor. Load fonts with next/font.
3. Build ToolLayout (title, controls strip, figure slot, readouts, prose, callouts, math, try-this).
4. Build the confidence interval tool. The math in `lib/stats` is written and tested first.
5. Run `critique`, then `audit`, then the Vercel guidelines review. Fix, commit.
6. Repeat for the CLT tool. Deploy.

## Pages

- Home: live figure, tool index, one line about who made it.
- Lab: index of all tools, then one page per tool (layout above).
- Papers: list of papers with your take on each. Reading mode: one column, serif, title, one-line verdict, then the write-up.
- Projects: ruled list. Each row has the name, one sentence, a status (live, building, planned) and a link when there is one. First rows: p-insight, the sports analytics engine, the strategy backtesting engine (status: building).
- About: see below.

### About page

Reading mode, first person, plain voice. Left-aligned, 62ch column, no stock photos. A real photo can be added later.

```
About
+--------------------------------------------------+
| Short intro: who you are, what draws you to stats|
|--------------------------------------------------|
| What I'm building      (ruled list, status each) |
| What I read            (books and papers, links) |
| What I've studied      (courses, each a link)    |
|--------------------------------------------------|
| Resume (PDF)   LinkedIn   GitHub   Email         |
+--------------------------------------------------+
```

- Use numbering or a timeline only if the content really is a sequence (a dated study path might be).
- Course and project rows use the same ruled-row component as the Lab index, so the site feels like one system.
- Content comes from `content/about.ts` and the PDF from `public/`, so editing the page never means touching layout code.
- Copy is decided later. Placeholders must be clearly marked as placeholders, never invented claims.
