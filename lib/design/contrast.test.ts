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
    ['ink', 'paper', 16.0056],
    ['graphite', 'paper', 5.311],
    ['control', 'paper', 4.9955],
    ['captured', 'surface', 5.0555],
    ['captured', 'paper', 4.5764],
    ['missed', 'surface', 4.7754],
    ['missed', 'paper', 4.3229],
    ['missedText', 'paper', 4.8142],
    ['missedText', 'surface', 5.3181],
    ['missedText', 'misreadingFill', 4.6271],
    ['hairline', 'paper', 1.1964],
    ['surface', 'control', 5.5185],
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

  it('missed on paper is below 4.5 (why missedText exists)', () => {
    expect(contrastRatio(palette.missed, palette.paper)).toBeLessThan(4.5)
  })
})
