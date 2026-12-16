import { describe, expect, it } from 'vitest'
import { contourLevels, contourSegments, sampleGrid, type Grid } from './contour'

function segments(flat: number[]): [number, number, number, number][] {
  const out: [number, number, number, number][] = []
  for (let k = 0; k < flat.length; k += 4) out.push([flat[k], flat[k + 1], flat[k + 2], flat[k + 3]])
  return out
}
const length = (segs: [number, number, number, number][]) => segs.reduce((s, [a, b, c, d]) => s + Math.hypot(c - a, d - b), 0)

describe('contourSegments', () => {
  it('a linear function: every point lies exactly on the line and the pieces add up to its length', () => {
    // f = x + 2y on [0, 1]^2; level 1.3 runs from (1, 0.15) to (0, 0.65), length sqrt(1.25).
    const g = sampleGrid((x, y) => x + 2 * y, [0, 1], [0, 1], 11, 11)
    const segs = segments(contourSegments(g, 1.3))
    expect(segs.length).toBeGreaterThan(0)
    for (const [a, b, c, d] of segs) {
      expect(Math.abs(a + 2 * b - 1.3)).toBeLessThan(1e-12)
      expect(Math.abs(c + 2 * d - 1.3)).toBeLessThan(1e-12)
    }
    expect(Math.abs(length(segs) - Math.sqrt(1.25))).toBeLessThan(1e-12)
  })
  it('a circle: points within 1e-3 of the radius, length within 0.1% of 2 pi r, and the curve is closed', () => {
    // f = x^2 + y^2 on a 101 x 101 grid over [-1, 1]^2 (spacing 0.02, so every grid value is a multiple of 0.0004).
    // Level 0.2113 is not such a multiple, so the curve never passes through a grid point.
    const level = 0.2113
    const r = Math.sqrt(level)
    const g = sampleGrid((x, y) => x * x + y * y, [-1, 1], [-1, 1], 101, 101)
    const segs = segments(contourSegments(g, level))
    for (const [a, b, c, d] of segs) {
      expect(Math.abs(Math.hypot(a, b) - r)).toBeLessThan(1e-3)
      expect(Math.abs(Math.hypot(c, d) - r)).toBeLessThan(1e-3)
    }
    expect(Math.abs(length(segs) - 2 * Math.PI * r) / (2 * Math.PI * r)).toBeLessThan(1e-3)
    const ends = new Map<string, number>()
    for (const [a, b, c, d] of segs)
      for (const key of [`${a.toFixed(9)},${b.toFixed(9)}`, `${c.toFixed(9)},${d.toFixed(9)}`]) ends.set(key, (ends.get(key) ?? 0) + 1)
    for (const count of ends.values()) expect(count).toBe(2)
  })
  it('saddle (case 5): the centre value decides which corners join', () => {
    const grid = (v: number[]): Grid => ({ values: Float64Array.from(v), nx: 2, ny: 2, xDomain: [0, 1], yDomain: [0, 1] })
    // values (0,0) = 1, (1,0) = 0, (0,1) = 0, (1,1) = 1; centre 0.5 >= level 0.5: cut off the low corners.
    expect(contourSegments(grid([1, 0, 0, 1]), 0.5)).toEqual([0.5, 0, 1, 0.5, 0, 0.5, 0.5, 1])
    // level 0.6: centre 0.5 < 0.6: cut off the high corners (0, 0) and (1, 1).
    const low = contourSegments(grid([1, 0, 0, 1]), 0.6)
    expect(low.map((v) => Number(v.toFixed(12)))).toEqual([0, 0.4, 0.4, 0, 1, 0.6, 0.6, 1])
  })
  it('no segments when the level is outside the range of the values', () => {
    const g = sampleGrid((x, y) => x * y, [0, 1], [0, 1], 5, 5)
    expect(contourSegments(g, 2)).toEqual([])
    expect(contourSegments(g, -1)).toEqual([])
  })
  it('rejects a grid whose size does not match', () => {
    expect(() => contourSegments({ values: new Float64Array(5), nx: 2, ny: 2, xDomain: [0, 1], yDomain: [0, 1] }, 0)).toThrow(RangeError)
    expect(() => sampleGrid(() => 0, [0, 1], [0, 1], 1, 4)).toThrow(RangeError)
  })
})

describe('sampleGrid and contourLevels', () => {
  it('rows run from the bottom: value(i, j) = values[j * nx + i]', () => {
    const g = sampleGrid((x, y) => 10 * x + y, [0, 2], [0, 1], 3, 2)
    expect(Array.from(g.values)).toEqual([0, 10, 20, 1, 11, 21])
  })
  it('levels are evenly spaced strictly inside the range', () => {
    expect(contourLevels(0, 1, 4)).toEqual([0.2, 0.4, 0.6, 0.8])
    expect(contourLevels(-3, 3, 1)).toEqual([0])
    expect(() => contourLevels(1, 1, 3)).toThrow(RangeError)
    expect(() => contourLevels(0, 1, 0)).toThrow(RangeError)
  })
})
