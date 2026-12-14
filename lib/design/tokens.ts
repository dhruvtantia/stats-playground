export const palette = {
  paper: '#F2F4F3', // page ground
  surface: '#FFFFFF', // figure panel
  ink: '#15191C', // text, true-mean line
  graphite: '#5B6670', // secondary text, axes, control outlines
  hairline: '#DCE1E0', // decorative rules only (1.2:1, never a control border)
  captured: '#0E7C74', // data that captured the truth
  missed: '#CF3F2A', // data that missed: marks on surface only
  missedText: '#C23B27', // missed, as text on paper or callouts (missed on paper is 4.32:1, fails)
  control: '#2F5BEA', // sliders, focus ring, selected state; the only blue
  misreadingFill: '#FDEBEC', // "common misreading" callout
  correctFill: '#EDF3EC', // "correct reading" callout
} as const

export type PaletteName = keyof typeof palette

/** Pairs used as text: WCAG AA needs 4.5:1. [foreground, background] */
export const textPairs: ReadonlyArray<readonly [PaletteName, PaletteName]> = [
  ['ink', 'paper'], ['ink', 'surface'], ['ink', 'misreadingFill'], ['ink', 'correctFill'],
  ['graphite', 'paper'], ['graphite', 'surface'], ['graphite', 'misreadingFill'], ['graphite', 'correctFill'],
  ['captured', 'paper'], ['captured', 'surface'],
  ['missedText', 'paper'], ['missedText', 'surface'], ['missedText', 'misreadingFill'],
  ['control', 'paper'], ['control', 'surface'],
  ['surface', 'control'],
]

/** Pairs used as UI boundaries or data marks: 3:1. */
export const uiPairs: ReadonlyArray<readonly [PaletteName, PaletteName]> = [
  ['graphite', 'paper'], ['graphite', 'surface'],
  ['control', 'paper'], ['control', 'surface'],
  ['captured', 'surface'], ['missed', 'surface'],
]
