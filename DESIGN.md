---
name: Stats Playground
description: Interactive statistics tools. Change a number and watch the picture respond.
colors:
  paper: "#F2F4F3"
  surface: "#FFFFFF"
  ink: "#15191C"
  graphite: "#5B6670"
  hairline: "#DCE1E0"
  captured: "#0E7C74"
  missed: "#CF3F2A"
  missed-text: "#C23B27"
  control: "#2F5BEA"
  misreading-fill: "#FDEBEC"
  correct-fill: "#EDF3EC"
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

Every page is built around one figure drawn like a plate in a good statistics textbook: thin axes, direct labels on the data, a true value drawn in ink, and nothing decorative. The figure is the only bold thing on the page. Chrome recedes: a cool paper ground, hairline rules, plain sans-serif controls, and a serif reading column for the explanation that follows the figure.

Colour carries meaning, not brand. Teal means an interval captured the truth, red means it missed, blue means "you can move this". No other hue appears. Motion answers input; the one exception is the home hero's Galton board, which starts dropping balls on load, can always be paused, and stays still under reduced motion (PROJECT.md D106).

Rejected looks: a warm bone or cream ground with a serif display and one muted accent; grids of identical cards; uppercase tracked labels and pill tags; scroll-reveal animation on every section; heavy shadows.

**Key Characteristics:**
- One memorable element per page: the figure.
- Colour is semantic: captured, missed, control. Never decoration.
- Flat: structure from hairlines and spacing, no shadows.
- Two type voices: Plex Sans to operate, Newsreader to read.
- Live numbers never jitter (tabular figures).

## Colors

A cool, near-neutral ground with three meaningful hues and two pale callout fills.

### Primary
- **Control Blue** (#2F5BEA): sliders, the focus ring, selected state. The only blue on the site. 5.00:1 on Paper.

### Data
- **Captured Teal** (#0E7C74): marks and text for data that captured the truth. 5.06:1 on Surface.
- **Missed Red** (#CF3F2A): marks for data that missed, on the white figure panel only. 4.78:1 on Surface; 4.32:1 on Paper, so never text on Paper.
- **Missed Text Red** (#C23B27): missed-related text on Paper, Surface or the misreading callout.

### Neutral
- **Paper** (#F2F4F3): the page ground. Cool, not cream.
- **Surface** (#FFFFFF): the figure panel and control fills.
- **Ink** (#15191C): text and the true-mean line. 16.01:1 on Paper.
- **Graphite** (#5B6670): secondary text, axes, and the outline of every input and slider track. 5.31:1 on Paper.
- **Hairline** (#DCE1E0): decorative rules only. 1.2:1 on Paper, so never a control border.
- **Bar** (#848D94): histogram bars, solid. 3.38:1 on Surface, 3.06:1 on Paper; the Ink curve on it is 5.24:1 (D66).

### Callout fills
- **Misreading Fill** (#FDEBEC): background of the "common misreading" callout.
- **Correct Fill** (#EDF3EC): background of the "correct reading" callout.

### Named Rules
**The Meaning Rule.** Captured and Missed are only ever used for data that did or did not capture the truth. They are never a brand colour, a link colour or a button colour.

**The Never Colour Alone Rule.** Captured and Missed are 1.06:1 against each other. A missed interval also gets a heavier stroke and an end cap, so the figure reads in greyscale.

**The Closed Palette Rule.** Tailwind's default palette is switched off (`--color-*: initial`). Only the eleven colours above exist. Text pairs pass 4.5:1 and UI boundary or mark pairs pass 3:1, enforced by `lib/design/contrast.test.ts`.

## Typography

**Interface font:** IBM Plex Sans (weights 400, 500, 600), fallback ui-sans-serif, system-ui, sans-serif. Set on `body`; used for headings, controls, labels and every live number.
**Reading font:** Newsreader (normal and italic), fallback Georgia, Times New Roman, serif. Used for explanations, Papers and About.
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

Left-aligned. Prose sits in one column of 62ch; the figure runs wider than the prose.

- **Tool page order:** title (a question, not a textbook heading), one sentence on what you will see, controls strip, figure, readouts under the axes (simulated beside theoretical), then "What you are seeing", the two callouts side by side, the math, and three "Try this" prompts.
- **Home:** a hero with the title, the one-line promise and "Open the lab" beside a flat Galton board drawn on the Paper ground (Graphite funnel, pegs and resting balls, Hairline column walls, Ink falling balls, one Ink line for the expected pile), then the tool directory: one ruled row per tool (name, one line), two columns from 768px, one on phones (PROJECT.md D106, D107).
- **Lists:** tools, projects and courses use the same ruled row (name, one descriptor, a status or action), never a card grid.
- **Mobile first:** sliders usable by thumb, touch targets at least 44px tall. On a phone the controls strip keeps n, level and Play visible and moves the rest into a collapsible "Assumptions" panel (PROJECT.md D26).
- **Spacing:** no spacing tokens yet; Tailwind's default spacing scale is in use.

## Elevation & Depth

Flat. No shadows anywhere. Structure comes from hairline rules, the white figure panel on the paper ground, and spacing.

**The No Shadow Rule.** No `box-shadow` on cards, panels, menus or buttons. If something needs separating, use a hairline or space.

## Shapes

- **Controls** (buttons, inputs, slider thumbs and tracks): softly rounded (6px, `rounded-control`), outlined in Graphite.
- **Figure frame:** square corners (no radius). The plate is a rectangle.
- **Focus:** a 2px Control Blue outline with a 2px offset on every focusable element.
- **Rules:** 1px Hairline lines between sections and list rows.

## Components

Built so far: layout and nav (A5), the Lab ruled list (A6), controls (A7), figures (A8), callouts and math (A9), all under `components/` with previews under `/dev`. The rules below were recorded from DESIGN_PLAN.md before those steps and still describe them.

- **Button.** Plain and labelled by what it does ("Add 1,000 samples", "Reset"). Surface fill, Ink text, Graphite 1px border, 6px radius, 1rem horizontal padding, at least 44px tall, UI type. Focus: the Control Blue ring. Hover: Paper fill and Ink border; a Control Blue button darkens to Control Hover (#2449C4). Colour only, never size or position (D67).
- **Slider and number field.** Hand-built (no shadcn/ui, D26). Track and outline in Graphite; thumb, filled track and selected state in Control Blue. Always labelled, value shown in tabular figures.
- **Readout.** Label in Small Graphite, value in tabular figures, the theoretical value beside the simulated one ("94.8% vs promised 95%").
- **Callouts.** "Common misreading" on Misreading Fill and "Correct reading" on Correct Fill, Ink text, square corners, no border, side by side on wide screens.
- **Ruled row.** One line per item between Hairline rules: name, descriptor, status or link. Shared by the Lab index, Projects and About.
- **Interval figure (signature).** On the Surface panel. True mean as an Ink line. Captured intervals as thin Captured Teal strokes; missed intervals as heavier Missed Red strokes with an end cap. Thin Graphite axes, direct labels on the data, no legend where a label will do.
- **Icons.** Phosphor, bold weight. No Lucide.

## Do's and Don'ts

### Do:
- **Do** spend boldness only on the figure.
- **Do** use Missed Text Red (#C23B27), not Missed Red, for any missed-related text on Paper.
- **Do** outline every input and slider track in Graphite (#5B6670).
- **Do** set live numbers in Plex Sans with `tabular-nums`.
- **Do** keep reading prose at 1.125rem Newsreader, line-height 1.65, 62ch.
- **Do** move only in response to a click or drag, except the home hero's Galton board (with its pause button).
- **Do** honour `prefers-reduced-motion`: show the end state and a Play button.
- **Do** write buttons as the action they perform, in sentence case.

### Don't:
- **Don't** use any colour outside the eleven tokens.
- **Don't** use Captured or Missed as brand, link or button colours.
- **Don't** rely on colour alone to separate captured from missed.
- **Don't** use Hairline (#DCE1E0) as a control border.
- **Don't** add shadows, gradients, or a radius on the figure frame.
- **Don't** use uppercase labels, pill tags, eyebrows, emoji, or marketing words ("Elevate", "Seamless", "Unleash").
- **Don't** lay out tools or projects as a grid of identical cards.
- **Don't** add scroll-reveal or decorative animation.
- **Don't** use a warm bone or cream ground.
- **Don't** use Lucide icons or shadcn/ui.
