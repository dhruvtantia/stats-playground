import { describe, expect, it } from 'vitest'
import { niceTicks, scaleLinear } from './scale'

describe('scaleLinear', () => {
  it('maps domain to range linearly, without clamping', () => {
    const s = scaleLinear([0, 10], [0, 100])
    expect(s(0)).toBe(0)
    expect(s(5)).toBe(50)
    expect(s(10)).toBe(100)
    expect(s(-1)).toBe(-10)
    expect(s(12)).toBe(120)
  })
  it('inverts', () => {
    const s = scaleLinear([0, 10], [0, 100])
    expect(s.invert(25)).toBe(2.5)
  })
  it('handles a reversed range (SVG y grows downward)', () => {
    const s = scaleLinear([0, 10], [100, 0])
    expect(s(2)).toBe(80)
    expect(s.invert(80)).toBeCloseTo(2, 12)
  })
  it('exposes domain and range', () => {
    const s = scaleLinear([40, 60], [12, 628])
    expect(s.domain).toEqual([40, 60])
    expect(s.range).toEqual([12, 628])
  })
  it('maps a zero-width domain to the middle of the range', () => {
    expect(scaleLinear([3, 3], [0, 100])(3)).toBe(50)
  })
})

describe('niceTicks', () => {
  it('reference value from PROJECT.md A8: (0, 97, 5)', () => {
    expect(niceTicks(0, 97, 5)).toEqual([0, 20, 40, 60, 80, 100])
  })
  it.each([
    [0, 1, 5, [0, 0.2, 0.4, 0.6, 0.8, 1]],
    [-2.3, 2.3, 4, [-4, -2, 0, 2, 4]],
    [0.5, 4.5, 4, [0, 1, 2, 3, 4, 5]],
    [40, 60, 5, [40, 45, 50, 55, 60]],
    [93, 97, 4, [93, 94, 95, 96, 97]],
    [0, 0.0097, 5, [0, 0.002, 0.004, 0.006, 0.008, 0.01]],
  ])('niceTicks(%d, %d, %d)', (min, max, count, expected) => {
    expect(niceTicks(min, max, count)).toEqual(expected)
  })
  it('always covers the domain', () => {
    for (const [min, max] of [[0, 97], [-2.3, 2.3], [0.13, 0.87], [12, 1234], [-50, -3]]) {
      const t = niceTicks(min, max, 5)
      expect(t[0]).toBeLessThanOrEqual(min)
      expect(t[t.length - 1]).toBeGreaterThanOrEqual(max)
    }
  })
  it('returns the single value when min equals max', () => {
    expect(niceTicks(5, 5, 5)).toEqual([5])
  })
  it('rejects bad input', () => {
    expect(() => niceTicks(1, 0, 5)).toThrow(RangeError)
    expect(() => niceTicks(0, Number.NaN, 5)).toThrow(RangeError)
    expect(() => niceTicks(0, 1, 0)).toThrow(RangeError)
    expect(() => niceTicks(0, 1, 2.5)).toThrow(RangeError)
  })
})
