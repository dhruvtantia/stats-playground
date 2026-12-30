---
name: Stats Playground
description: Interactive statistics tools. Change a number and watch the picture respond.
colors:
  paper: "#0E1216"
  surface: "#161C22"
  raised: "#212A33"
  bar: "#6B7884"
  ink: "#E6EAED"
  graphite: "#9AA6B0"
  hairline: "#2A343E"
  captured: "#3FBFB2"
  missed: "#FF7A66"
  missed-text: "#FF9483"
  control: "#7C9CFF"
  control-hover: "#9DB5FF"
  misreading-fill: "#2B1D1E"
  correct-fill: "#14292A"
typography:
  display:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  h2:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  h3:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  control: "6px"
  panel: "12px"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.control}"
    padding: "0 1rem"
  callout-misreading:
    backgroundColor: "{colors.misreading-fill}"
    textColor: "{colors.ink}"
  callout-correct:
    backgroundColor: "{colors.correct-fill}"
    textColor: "{colors.ink}"
  figure-panel:
    backgroundColor: "{colors.surface}"
---

# Design System: Stats Playground

Recorded by Impeccable `document` (scan mode) from `app/globals.css`, `app/layout.tsx`, `lib/design/tokens.ts` and `app/dev/tokens/`. Where the code is silent, the rules come from `DESIGN_PLAN.md`. Product facts (users, voice, principles) live in `PRODUCT.md` and are not repeated here.

## Overview

**Creative North Star: "The Textbook Plate"**

Every page is built around one figure drawn like a plate in a good statistics textbook: thin axes, direct labels on the data, a true value drawn in ink, and nothing decorative. The figure is the only bold thing on the page. Chrome recedes: a near-black ground, hairline rules, plain sans-serif controls, and a serif reading column for the explanation that follows the figure.

Colour carries meaning, not brand. Teal means an interval captured the truth, red means it missed, blue means "you can move this". No other hue appears. Motion answers input; the one exception is the home hero's Galton board, which starts dropping balls on load, can always be paused, and stays still under reduced motion (PROJECT.md D106).

Rejected looks: a light theme or a theme switch (D118); a warm bone or cream ground with a serif display and one muted accent; uppercase tracked labels and pill tags; scroll-reveal animation on every section; heavy shadows.

**Key Characteristics:**
- One memorable element per page: the figure.
- Colour is semantic: captured, missed, control. Never decoration.
- Flat: structure from hairlines and spacing, no shadows.
- Two type voices: Plex Sans to operate, Newsreader to read.
- Live numbers never jitter (tabular figures).

## Colors

Dark only (D118): a near-black, slightly blue ground with three meaningful hues and two dark callout fills. "Paper" and "Ink" are role names kept from the light theme: the page ground and the text.

### Primary
- **Control Blue** (#7C9CFF): sliders, the focus ring, selected state. The only blue on the site. 7.21:1 on Paper. Text on a filled control is Surface (6.59:1), never white.

### Data
- **Captured Teal** (#3FBFB2): marks and text for data that captured the truth. 7.61:1 on Surface.
- **Missed Red** (#FF7A66): marks for data that missed. 6.73:1 on Surface, 7.37:1 on Paper.
- **Missed Text Red** (#FF9483): missed-related text on Paper, Surface or the misreading callout (7.57:1 there).

### Neutral
- **Paper** (#0E1216): the page ground.
- **Surface** (#161C22): the figure panel and control fills.
- **Raised** (#212A33): the hover fill of a control.
- **Ink** (#E6EAED): text and the true-mean line. 15.54:1 on Paper.
- **Graphite** (#9AA6B0): secondary text and axes. 7.57:1 on Paper.
- **Hairline** (#2A343E): decorative rules only. 1.49:1 on Paper, so never a control border.
- **Bar** (#6B7884): histogram bars, solid, and the outline of every input and button. 3.80:1 on Surface, 4.16:1 on Paper; the Ink curve on it is 3.74:1.

### Callout fills
- **Misreading Fill** (#2B1D1E): background of the "common misreading" callout.
- **Correct Fill** (#14292A): background of the "correct reading" callout.

### Named Rules
**The Meaning Rule.** Captured and Missed are only ever used for data that did or did not capture the truth. They are never a brand colour, a link colour or a button colour.

**The Never Colour Alone Rule.** Captured and Missed are 1.13:1 against each other. A missed interval also gets a heavier stroke and an end cap, so the figure reads in greyscale.

**The Closed Palette Rule.** Tailwind's default palette is switched off (`--color-*: initial`). Only the fourteen colours above exist. Text pairs pass 4.5:1 and UI boundary or mark pairs pass 3:1, enforced by `lib/design/contrast.test.ts`.

## Typography

**Interface font:** IBM Plex Sans (weights 400, 500, 600), fallback ui-sans-serif, system-ui, sans-serif. Set on `body`; used for headings, controls, labels and every live number.
**Reading font:** Newsreader (normal and italic), fallback Georgia, Times New Roman, serif. Used for explanations.
**Math:** KaTeX 0.19.1, rendered on the server through `<MathBlock>` and `<InlineMath>` (A9, D43).

### Hierarchy
- **Display** (600, 3.5rem, line-height 1.05, tracking -0.01em): the home page title only.
- **H2** (600, 2.25rem, line-height 1.15, tracking -0.01em): page titles.
- **H3** (600, 1.5rem, line-height 1.3, tracking -0.01em): section headings.
- **Body** (Newsreader 400, 1.125rem, line-height 1.65, measure 62ch): reading prose, via the `prose-read` utility.
- **UI** (400, 1rem, line-height 1.5): controls, buttons, readouts. The `body` default.
- **Small** (400, 0.875rem, line-height 1.45): captions, axis labels, secondary notes, usually in Graphite.

### Named Rules
**The Steady Numbers Rule.** Every number that changes while the visitor watches uses `tabular-nums` so the digits do not shift sideways.

**The Sentence Case Rule.** Headings are sentence case with balanced wrapping. No uppercase labels, no eyebrow above every heading, no single word set in an accent colour.

## Layout

Left-aligned, page width 80rem. Prose sits in one column of 62ch; the figure runs wider than the prose.

- **Tool page order:** title (a question, not a textbook heading), one sentence on what you will see, then from 1024px the controls in a 21rem column on the left with the figure and its readouts beside them (D119); below 1024px controls, figure, readouts in one column. Then "What you are seeing", the two callouts side by side, the math, and three "Try this" prompts.
- **Home:** a hero with the title, the one-line promise and "Open the lab" beside a flat Galton board drawn on the Paper ground (Graphite funnel, pegs and resting balls, Hairline column walls, Ink falling balls, one Ink line for the expected pile), then the tool directory: one ruled row per tool (name, one line), two columns from 768px, one on phones (PROJECT.md D106, D107).
- **Lists:** tools, projects and courses use the same ruled row (name, one descriptor, a status or action), never a card grid.
- **Mobile first:** sliders usable by thumb, touch targets at least 44px tall. On a phone the controls keep n, level and Play visible and moves the rest into a collapsible "Assumptions" panel (PROJECT.md D26).
- **Spacing:** no spacing tokens yet; Tailwind's default spacing scale is in use.

## Elevation & Depth

Flat. No shadows anywhere. Structure comes from hairline rules, the lighter figure panel on the dark ground, and spacing.

**The No Shadow Rule.** No `box-shadow` on cards, panels, menus or buttons. If something needs separating, use a hairline or space.

## Shapes

- **Controls** (buttons, inputs, slider thumbs and tracks): softly rounded (6px, `rounded-control`), outlined in Bar.
- **Figure panel:** 12px (`rounded-panel`), 1px Hairline border.
- **Focus:** a 2px Control Blue outline with a 2px offset on every focusable element.
- **Rules:** 1px Hairline lines between sections and list rows.

## Components

Built so far: layout and nav (A5), the Lab ruled list (A6), controls (A7), figures (A8), callouts and math (A9), all under `components/` with previews under `/dev`. The rules below were recorded from DESIGN_PLAN.md before those steps and still describe them.

- **Button.** Plain and labelled by what it does ("Add 1,000 samples", "Reset"). Surface fill, Ink text, Bar 1px border, 6px radius, 1rem horizontal padding, at least 44px tall, UI type. Focus: the Control Blue ring. Hover: Raised fill and Ink border; a Control Blue button lightens to Control Hover (#9DB5FF). Colour only, never size or position (D67).
- **Slider and number field.** Hand-built (no shadcn/ui, D26). Native track, outline in Bar; thumb, filled track and selected state in Control Blue. Always labelled, value shown in tabular figures.
- **Readout** (`components/layout/Readouts.tsx`). One or two headline numbers at H3 size, the rest in a quiet grid. Label in Small Graphite, value in tabular figures, the theoretical value beside the simulated one ("94.8% vs promised 95%").
- **Callouts.** "Common misreading" on Misreading Fill and "Correct reading" on Correct Fill, Ink text, square corners, no border, side by side on wide screens.
- **Ruled row.** One line per item between Hairline rules: name, descriptor, status or link. Used by the Lab index.
- **Interval figure (signature).** On the Surface panel. True mean as an Ink line. Captured intervals as thin Captured Teal strokes; missed intervals as heavier Missed Red strokes with an end cap. Thin Graphite axes, direct labels on the data, no legend where a label will do.
- **Icons.** Phosphor, bold weight. No Lucide.

## Do's and Don'ts

### Do:
- **Do** spend boldness only on the figure.
- **Do** use Missed Text Red (#FF9483), not Missed Red, for missed-related text.
- **Do** outline every input in Bar (#6B7884).
- **Do** set live numbers in Plex Sans with `tabular-nums`.
- **Do** keep reading prose at 1.125rem Newsreader, line-height 1.65, 62ch.
- **Do** move only in response to a click or drag, except the home hero's Galton board (with its pause button).
- **Do** honour `prefers-reduced-motion`: show the end state and a Play button.
- **Do** write buttons as the action they perform, in sentence case.

### Don't:
- **Don't** use any colour outside the fourteen tokens.
- **Don't** use Captured or Missed as brand, link or button colours.
- **Don't** rely on colour alone to separate captured from missed.
- **Don't** use Hairline (#2A343E) as a control border.
- **Don't** add shadows or gradients.
- **Don't** use uppercase labels, pill tags, eyebrows, emoji, or marketing words ("Elevate", "Seamless", "Unleash").
- **Don't** lay out tools or projects as a grid of identical cards.
- **Don't** add scroll-reveal or decorative animation.
- **Don't** use a warm bone or cream ground.
- **Don't** use Lucide icons or shadcn/ui.
