import { describe, expect, it } from 'vitest'
import { contrastRatio, relativeLuminance } from './contrast'
import { palette, textPairs, uiPairs } from './tokens'

describe('relativeLuminance', () => {
  it('is 1 for white and 0 for black', () => {
    expect(relativeLuminance('#FFFFFF')).toBe(1)
    expect(relativeLuminance('#000000')).toBe(0)
  })
  it('matches the reference for paper', () => {
    expect(relativeLuminance('#F2F4F3')).toBeCloseTo(0.900497, 5)
  })
  it.each(['red', '#FFF', 'F2F4F3'])('throws for %s', (input) => {
    expect(() => relativeLuminance(input)).toThrow(`Invalid hex color: ${input}`)
  })
})

describe('contrastRatio', () => {
  it('is 21 for black on white, in either order', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 10)
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 10)
  })

  const reference: ReadonlyArray<[string, string, number]> = [
    ['ink', 'paper', 15.5417],
    ['ink', 'raised', 12.0227],
    ['graphite', 'paper', 7.5712],
    ['graphite', 'surface', 6.9119],
    ['control', 'paper', 7.214],
    ['captured', 'surface', 7.6076],
    ['captured', 'paper', 8.3334],
    ['missed', 'surface', 6.7257],
    ['missedText', 'surface', 8.0239],
    ['missedText', 'misreadingFill', 7.5668],
    ['hairline', 'paper', 1.4857],
    ['bar', 'surface', 3.797],
    ['ink', 'bar', 3.7367],
    ['surface', 'control', 6.5857],
  ]
  it.each(reference)('%s on %s is %f', (fg, bg, expected) => {
    const f = palette[fg as keyof typeof palette]
    const b = palette[bg as keyof typeof palette]
    expect(contrastRatio(f, b)).toBeCloseTo(expected, 3)
  })

  it.each(textPairs.map(([f, b]) => [f, b]))('text pair %s on %s is at least 4.5', (f, b) => {
    expect(contrastRatio(palette[f], palette[b])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(uiPairs.map(([f, b]) => [f, b]))('ui pair %s on %s is at least 3', (f, b) => {
    expect(contrastRatio(palette[f], palette[b])).toBeGreaterThanOrEqual(3)
  })

  it('captured and missed are close to each other (why missed marks are also heavier, with end caps)', () => {
    expect(contrastRatio(palette.captured, palette.missed)).toBeLessThan(1.5)
  })
})
