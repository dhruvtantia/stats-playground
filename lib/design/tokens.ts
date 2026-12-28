export const palette = {
  paper: '#0E1216', // page ground (dark only, D118; the names keep their meaning from the light theme)
  surface: '#161C22', // figure panel, control fills
  raised: '#212A33', // hover fill of a control or a card
  ink: '#E6EAED', // text, true-mean line
  graphite: '#9AA6B0', // secondary text, axes
  hairline: '#2A343E', // decorative rules only (1.5:1, never a control border)
  bar: '#6B7884', // histogram bars, control borders
  captured: '#3FBFB2', // data that captured the truth
  missed: '#FF7A66', // data that missed: marks
  missedText: '#FF9483', // missed, as text
  control: '#7C9CFF', // sliders, focus ring, selected state; the only blue
  controlHover: '#9DB5FF', // a filled control under the pointer
  misreadingFill: '#2B1D1E', // "common misreading" callout
  correctFill: '#14292A', // "correct reading" callout
} as const

export type PaletteName = keyof typeof palette

/** Pairs used as text: WCAG AA needs 4.5:1. [foreground, background] */
export const textPairs: ReadonlyArray<readonly [PaletteName, PaletteName]> = [
  ['ink', 'paper'], ['ink', 'surface'], ['ink', 'raised'], ['ink', 'misreadingFill'], ['ink', 'correctFill'],
  ['graphite', 'paper'], ['graphite', 'surface'], ['graphite', 'raised'], ['graphite', 'misreadingFill'], ['graphite', 'correctFill'],
  ['captured', 'paper'], ['captured', 'surface'],
  ['missedText', 'paper'], ['missedText', 'surface'], ['missedText', 'misreadingFill'],
  ['control', 'paper'], ['control', 'surface'],
  ['surface', 'control'], ['surface', 'controlHover'],
]

/** Pairs used as UI boundaries or data marks: 3:1. */
export const uiPairs: ReadonlyArray<readonly [PaletteName, PaletteName]> = [
  ['graphite', 'paper'], ['graphite', 'surface'],
  ['control', 'paper'], ['control', 'surface'],
  ['captured', 'surface'], ['missed', 'surface'],
  ['bar', 'paper'], ['bar', 'surface'], ['bar', 'raised'], ['ink', 'bar'],
  ['captured', 'correctFill'], ['missedText', 'misreadingFill'],
]
