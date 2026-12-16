// Random-walk Metropolis-Hastings on two-dimensional targets (PROJECT.md 4.7, decision D83).
// Proposal: the current point plus width x (Z1, Z2), Z1, Z2 independent standard normal draws. The proposal is
// symmetric, so the move is accepted with probability min(1, density(proposal) / density(current)); a rejected
// move repeats the current point. Step i (1-based) of a chain uses its own generator createRng(intervalSeed(seed,
// i - 1)) (D47): a chain is the same however it is batched. Each step uses two normal draws then one uniform.
import { createRng, normal, type Rng } from './rng'
import { intervalSeed } from './simulate-ci'

export type Target2DId = 'correlated' | 'banana' | 'two-peaks'
export const TARGET_2D_IDS: readonly Target2DId[] = ['correlated', 'banana', 'two-peaks']

export interface Target2D {
  id: Target2DId
  /** The density, normalised to integrate to 1 over the plane. */
  density: (x: number, y: number) => number
  /** log density up to an additive constant: all the sampler needs. */
  logDensity: (x: number, y: number) => number
  /** Exact moments: mean (x, y) and [var x, cov xy, var y]. */
  mean: readonly [number, number]
  cov: readonly [number, number, number]
  /** The part of the plane the tool shows. */
  xDomain: readonly [number, number]
  yDomain: readonly [number, number]
}

/** Correlation of the correlated normal. */
export const RHO = 0.9
/** Banana: x ~ N(0, 1), y given x ~ N(x^2 - 1, BANANA_SD^2). */
export const BANANA_SD = 0.5
/** Two peaks: an equal mix of two round normals with these centres and SD. */
export const PEAK = 2
export const PEAK_SD = 0.6

const LOG_2PI = Math.log(2 * Math.PI)

const correlated: Target2D = (() => {
  const q = 1 - RHO * RHO
  const logC = -LOG_2PI - 0.5 * Math.log(q)
  const logDensity = (x: number, y: number) => -(x * x - 2 * RHO * x * y + y * y) / (2 * q)
  return {
    id: 'correlated',
    density: (x, y) => Math.exp(logC + logDensity(x, y)),
    logDensity,
    mean: [0, 0],
    cov: [1, RHO, 1],
    xDomain: [-4, 4],
    yDomain: [-4, 4],
  }
})()

const banana: Target2D = (() => {
  const s2 = BANANA_SD * BANANA_SD
  const logC = -LOG_2PI - Math.log(BANANA_SD)
  const logDensity = (x: number, y: number) => {
    const r = y - (x * x - 1)
    return -0.5 * x * x - (r * r) / (2 * s2)
  }
  return {
    id: 'banana',
    density: (x, y) => Math.exp(logC + logDensity(x, y)),
    logDensity,
    // E[y] = E[x^2] - 1 = 0; var y = var(x^2) + s^2 = 2 + s^2; cov(x, y) = E[x^3] = 0.
    mean: [0, 0],
    cov: [1, 0, 2 + s2],
    xDomain: [-4, 4],
    yDomain: [-3, 5],
  }
})()

const twoPeaks: Target2D = (() => {
  const s2 = PEAK_SD * PEAK_SD
  const logC = -LOG_2PI - 2 * Math.log(PEAK_SD) + Math.log(0.5)
  const logDensity = (x: number, y: number) => {
    const a = -((x - PEAK) ** 2 + (y - PEAK) ** 2) / (2 * s2)
    const b = -((x + PEAK) ** 2 + (y + PEAK) ** 2) / (2 * s2)
    const m = Math.max(a, b)
    return m + Math.log(Math.exp(a - m) + Math.exp(b - m))
  }
  return {
    id: 'two-peaks',
    density: (x, y) => Math.exp(logC + logDensity(x, y)),
    logDensity,
    mean: [0, 0],
    cov: [s2 + PEAK * PEAK, PEAK * PEAK, s2 + PEAK * PEAK],
    xDomain: [-4, 4],
    yDomain: [-4, 4],
  }
})()

export const TARGETS_2D: Readonly<Record<Target2DId, Target2D>> = { correlated, banana, 'two-peaks': twoPeaks }

/** Every chain starts here, away from where the targets put their mass, so the early steps show the walk in. */
export const START: readonly [number, number] = [-3, 3]

export interface MhStep {
  /** The chain's next point: the proposal if accepted, else the current point again. */
  x: number
  y: number
  /** The proposal, kept for drawing a rejected move. */
  px: number
  py: number
  accepted: boolean
}

function checkWidth(width: number): void {
  if (!(Number.isFinite(width) && width > 0)) throw new RangeError(`width must be finite and > 0, got ${width}`)
}

/** One Metropolis-Hastings step from (x, y): two normal draws for the proposal, then one uniform for the decision. */
export function mhStep(t: Target2D, x: number, y: number, width: number, rng: Rng): MhStep {
  checkWidth(width)
  const px = x + width * normal(rng)
  const py = y + width * normal(rng)
  const logRatio = t.logDensity(px, py) - t.logDensity(x, y)
  const u = rng.next()
  const accepted = logRatio >= 0 || u < Math.exp(logRatio)
  return accepted ? { x: px, y: py, px, py, accepted } : { x, y, px, py, accepted }
}

/** Step i (1-based) of the chain with this seed, from (x, y). */
export function chainStep(t: Target2D, width: number, seed: number, i: number, x: number, y: number): MhStep {
  if (!Number.isInteger(i) || i < 1) throw new RangeError(`i must be an integer >= 1, got ${i}`)
  return mhStep(t, x, y, width, createRng(intervalSeed(seed, i - 1)))
}

export interface Chain {
  /** Points 0..n: xs[0], ys[0] is the start, xs[i], ys[i] the point after step i. */
  xs: Float64Array
  ys: Float64Array
  /** accepted[i] = 1 when step i moved (accepted[0] is 0). */
  accepted: Uint8Array
}

/** n steps of the chain with this seed from start. */
export function runChain(t: Target2D, width: number, seed: number, n: number, start: readonly [number, number] = START): Chain {
  checkWidth(width)
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`n must be an integer >= 0, got ${n}`)
  const xs = new Float64Array(n + 1)
  const ys = new Float64Array(n + 1)
  const accepted = new Uint8Array(n + 1)
  xs[0] = start[0]
  ys[0] = start[1]
  for (let i = 1; i <= n; i++) {
    const s = chainStep(t, width, seed, i, xs[i - 1], ys[i - 1])
    xs[i] = s.x
    ys[i] = s.y
    accepted[i] = s.accepted ? 1 : 0
  }
  return { xs, ys, accepted }
}
