// Pure helpers for CurveFigure (F2, decision D74).

const NICE = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]

/** Smallest "nice" number >= v from 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 times a power of ten. Needs a finite v > 0. */
export function niceCeil(v: number): number {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`niceCeil needs a finite v > 0, got ${v}`)
  const k = Math.floor(Math.log10(v))
  const mag = 10 ** k
  const m = v / mag
  for (const c of NICE) if (m <= c * (1 + 1e-12)) return Number((c * mag).toPrecision(12))
  return Number((10 * mag).toPrecision(12))
}

/** Number of decimals a step needs: 0.01 -> 2, 0.05 -> 2, 0.5 -> 1, 1 -> 0. */
export function stepDecimals(step: number): number {
  return Math.max(0, Math.ceil(-Math.log10(step) - 1e-9))
}

/** v rounded to the nearest origin + k * step, without floating noise (0.30000000000000004 -> 0.3); never -0. */
export function snapToStep(v: number, step: number, origin = 0): number {
  if (!Number.isFinite(step) || step <= 0) throw new RangeError(`step must be finite and > 0, got ${step}`)
  const raw = origin + Math.round((v - origin) / step) * step
  const out = Number(raw.toFixed(Math.max(stepDecimals(step), stepDecimals(Math.abs(origin) || 1))))
  return out === 0 ? 0 : out
}

/** y at x by linear interpolation on increasing xs (clamped to the first and last points). */
export function interpolateAt(xs: ArrayLike<number>, ys: ArrayLike<number>, x: number): number {
  const n = xs.length
  if (n === 0 || n !== ys.length) throw new RangeError('xs and ys must be non-empty and the same length')
  if (x <= xs[0]) return ys[0]
  if (x >= xs[n - 1]) return ys[n - 1]
  let lo = 0
  let hi = n - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (xs[mid] <= x) lo = mid
    else hi = mid
  }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo])
  return ys[lo] + t * (ys[hi] - ys[lo])
}

/**
 * Closed outline of the area under a sampled curve between from and to (clamped to the xs range), as [x, y] points:
 * down at from, along the curve, down at to. Empty when the clamped from >= to.
 */
export function areaPolygon(xs: ArrayLike<number>, ys: ArrayLike<number>, from: number, to: number): [number, number][] {
  const n = xs.length
  if (n === 0 || n !== ys.length) throw new RangeError('xs and ys must be non-empty and the same length')
  const a = Math.max(from, xs[0])
  const b = Math.min(to, xs[n - 1])
  if (!(a < b)) return []
  const pts: [number, number][] = [
    [a, 0],
    [a, interpolateAt(xs, ys, a)],
  ]
  for (let i = 0; i < n; i++) if (xs[i] > a && xs[i] < b) pts.push([xs[i], ys[i]])
  pts.push([b, interpolateAt(xs, ys, b)], [b, 0])
  return pts
}
