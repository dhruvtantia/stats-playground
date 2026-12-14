import { describe, expect, it } from 'vitest'
import { binCounts, equalWidthEdges } from './bins'

describe('binCounts', () => {
  it('reference value from PROJECT.md A8', () => {
    expect(binCounts([1, 2, 2, 3, 3, 3, 4, 4, 4, 4], [0.5, 1.5, 2.5, 3.5, 4.5])).toEqual([1, 2, 3, 4])
  })
  it('edge rule: bins are [left, right) except the last, which is [left, right]', () => {
    // 1 is the left edge of bin 0; 2 is the left edge of bin 1; 3 is the right edge of the last bin.
    expect(binCounts([1, 2, 3], [1, 2, 3])).toEqual([1, 2])
    expect(binCounts([0, 0.5, 1], [0, 0.5, 1])).toEqual([1, 2])
  })
  it('counts always sum to the number of values', () => {
    const values = Array.from({ length: 1000 }, (_, i) => (i * 0.6180339887) % 1)
    const counts = binCounts(values, equalWidthEdges(0, 1, 10))
    expect(counts).toHaveLength(10)
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1000)
  })
  it('returns zeros for no values', () => {
    expect(binCounts([], [0, 1, 2])).toEqual([0, 0])
  })
  it('throws for a value outside the edges, or NaN', () => {
    expect(() => binCounts([5], [0, 1])).toThrow(RangeError)
    expect(() => binCounts([-0.001], [0, 1])).toThrow(RangeError)
    expect(() => binCounts([Number.NaN], [0, 1])).toThrow(RangeError)
  })
  it('throws for fewer than 2 edges or edges that do not strictly increase', () => {
    expect(() => binCounts([0], [0])).toThrow(RangeError)
    expect(() => binCounts([0], [0, 0, 1])).toThrow(RangeError)
    expect(() => binCounts([0], [1, 0])).toThrow(RangeError)
  })
})

describe('equalWidthEdges', () => {
  it('splits [min, max] into equal bins and ends exactly at max', () => {
    expect(equalWidthEdges(0, 1, 4)).toEqual([0, 0.25, 0.5, 0.75, 1])
    const e = equalWidthEdges(-3, 3, 12)
    expect(e).toHaveLength(13)
    expect(e[0]).toBe(-3)
    expect(e[12]).toBe(3)
    expect(e[6]).toBeCloseTo(0, 12)
  })
  it('widens a zero-width range to [min - 0.5, max + 0.5]', () => {
    const e = equalWidthEdges(2, 2, 3)
    expect(e).toHaveLength(4)
    expect(e[0]).toBe(1.5)
    expect(e[1]).toBeCloseTo(1.8333333333, 9)
    expect(e[2]).toBeCloseTo(2.1666666667, 9)
    expect(e[3]).toBe(2.5)
  })
  it('rejects bad input', () => {
    expect(() => equalWidthEdges(1, 0, 4)).toThrow(RangeError)
    expect(() => equalWidthEdges(0, 1, 0)).toThrow(RangeError)
    expect(() => equalWidthEdges(0, Number.POSITIVE_INFINITY, 4)).toThrow(RangeError)
  })
})
