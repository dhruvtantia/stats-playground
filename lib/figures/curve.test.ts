import { describe, expect, it } from 'vitest'
import { areaPolygon, interpolateAt, niceCeil, snapToStep, stepDecimals } from './curve'
import { easeOutCubic, lerpArrays } from './tween'

describe('niceCeil', () => {
  it.each([
    [0.4388, 0.5],
    [1, 1],
    [1.01, 1.5],
    [2.2, 2.5],
    [7, 8],
    [8.0000001, 10],
    [0.0123, 0.015],
    [950, 1000],
    [3.5e-7, 4e-7],
  ])('niceCeil(%f) = %f', (v, want) => expect(niceCeil(v)).toBe(want))
  it('is never below its input', () => {
    for (let v = 0.001; v < 5000; v *= 1.37) expect(niceCeil(v)).toBeGreaterThanOrEqual(v)
  })
  it('rejects 0, negatives and non-finite values', () => {
    for (const v of [0, -1, Infinity, Number.NaN]) expect(() => niceCeil(v)).toThrow(RangeError)
  })
})

describe('snapToStep', () => {
  it.each([
    [0.30000000000000004, 0.1, 0, 0.3],
    [1.23456, 0.01, 0, 1.23],
    [-1.959964, 0.01, 0, -1.96],
    [3.6, 1, 0, 4],
    [0.47, 0.05, 0, 0.45],
    [0.2337, 0.001, 0, 0.234],
    [-0.004, 0.01, 0, 0],
    [0.83, 0.1, 0.5, 0.8],
    [7.26, 0.5, 0.5, 7.5],
  ])('snapToStep(%f, %f, origin %f) = %f', (v, step, origin, want) => expect(snapToStep(v, step, origin)).toBe(want))
  it('never returns -0', () => expect(Object.is(snapToStep(-0.001, 0.1), 0)).toBe(true))
  it('rejects a step that is not positive', () => {
    expect(() => snapToStep(1, 0)).toThrow(RangeError)
    expect(() => snapToStep(1, -0.1)).toThrow(RangeError)
  })
  it('stepDecimals', () => {
    expect([0.001, 0.01, 0.05, 0.1, 0.5, 1, 5].map(stepDecimals)).toEqual([3, 2, 2, 1, 1, 0, 0])
  })
})

describe('interpolateAt and areaPolygon', () => {
  const xs = [0, 1, 2, 3, 4]
  const ys = [0, 2, 4, 2, 0]
  it('interpolates linearly and clamps outside the grid', () => {
    expect(interpolateAt(xs, ys, 1.5)).toBe(3)
    expect(interpolateAt(xs, ys, 3.25)).toBe(1.5)
    expect(interpolateAt(xs, ys, 2)).toBe(4)
    expect(interpolateAt(xs, ys, -1)).toBe(0)
    expect(interpolateAt(xs, ys, 9)).toBe(0)
  })
  it('outlines the area between from and to', () => {
    expect(areaPolygon(xs, ys, 0.5, 2.5)).toEqual([
      [0.5, 0],
      [0.5, 1],
      [1, 2],
      [2, 4],
      [2.5, 3],
      [2.5, 0],
    ])
  })
  it('clamps to the grid and is empty for an empty interval', () => {
    expect(areaPolygon(xs, ys, -5, 1)).toEqual([
      [0, 0],
      [0, 0],
      [1, 2],
      [1, 0],
    ])
    expect(areaPolygon(xs, ys, 3, 3)).toEqual([])
    expect(areaPolygon(xs, ys, 3, 2)).toEqual([])
    expect(areaPolygon(xs, ys, 5, 9)).toEqual([])
  })
  it('the shoelace area of the outline equals the trapezoid integral', () => {
    const gx = Array.from({ length: 201 }, (_, i) => -4 + (8 * i) / 200)
    const gy = gx.map((x) => Math.exp(-x * x / 2))
    const poly = areaPolygon(gx, gy, -1.3, 0.77)
    let twice = 0
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i]
      const [x2, y2] = poly[(i + 1) % poly.length]
      twice += x1 * y2 - x2 * y1
    }
    let trap = 0
    for (let i = 0; i + 1 < poly.length - 1; i++) {
      const [x1, y1] = poly[i]
      const [x2, y2] = poly[i + 1]
      trap += ((x2 - x1) * (y1 + y2)) / 2
    }
    expect(Math.abs(Math.abs(twice) / 2 - trap)).toBeLessThan(1e-12)
  })
  it('rejects mismatched or empty arrays', () => {
    expect(() => areaPolygon([], [], 0, 1)).toThrow(RangeError)
    expect(() => interpolateAt([0, 1], [0], 0.5)).toThrow(RangeError)
  })
})

describe('tween helpers', () => {
  it('easeOutCubic runs from 0 to 1, clamped, and is increasing', () => {
    expect(easeOutCubic(0)).toBe(0)
    expect(easeOutCubic(1)).toBe(1)
    expect(easeOutCubic(-2)).toBe(0)
    expect(easeOutCubic(3)).toBe(1)
    expect(easeOutCubic(0.5)).toBe(0.875)
    let prev = 0
    for (let t = 0.05; t <= 1; t += 0.05) {
      expect(easeOutCubic(t)).toBeGreaterThan(prev)
      prev = easeOutCubic(t)
    }
  })
  it('lerpArrays blends element by element and rejects unequal lengths', () => {
    expect(lerpArrays([0, 10, -4], [2, 20, 4], 0.25)).toEqual([0.5, 12.5, -2])
    expect(lerpArrays([1, 2], [3, 4], 0)).toEqual([1, 2])
    expect(lerpArrays([1, 2], [3, 4], 1)).toEqual([3, 4])
    expect(() => lerpArrays([1], [1, 2], 0.5)).toThrow(RangeError)
  })
})
