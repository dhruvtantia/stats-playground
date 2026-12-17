// Bias-variance tool model (I4, decision D92). Noisy points from a known curve, f(x) = sin(2 pi x) on [0, 1], at n
// fixed, evenly spaced x; a polynomial of the chosen degree fitted by least squares (lib/stats/polyfit). For the
// visitor's data set: training and test error at every degree. For the method: the exact bias squared, variance and
// expected errors, and the same bias squared and variance estimated from 100 data sets drawn afresh.
// Data set j (from 0; 0 is the visitor's) uses its own generator createRng(intervalSeed(seed, j)) (D47): one normal
// draw per point, in order of x. Everything else is a pure function of the settings, cached.
import { createRng, normal } from '@/lib/stats/rng'
import { intervalSeed } from '@/lib/stats/simulate-ci'
import { designMatrix, gaussLegendre, householderQr, leverageAt, polyval, qrSolve, type Qr } from '@/lib/stats/polyfit'

export const truth = (x: number): number => Math.sin(2 * Math.PI * x)

export const MAX_DEGREE = 9
export const DEGREES = Array.from({ length: MAX_DEGREE + 1 }, (_, d) => d)
export const NOISES = [0.1, 0.3, 0.5] as const
export const SIZES = [10, 20, 40] as const
/** Data sets drawn for the bias and variance estimates (data set 0 included). */
export const REPEATS = 100
/** Fits drawn faintly behind the visitor's own (data sets 1 to SHOWN_FITS). */
export const SHOWN_FITS = 20
export const SEED_MAX = 4_294_967_295
export const DEFAULT_SEED = 12345

export interface BvSettings {
  degree: number
  /** SD of the noise added to each point. */
  noise: number
  /** Number of points in a data set. */
  n: number
  seed: number
}

export const DEFAULTS: BvSettings = { degree: 3, noise: 0.3, n: 10, seed: DEFAULT_SEED }

export interface BvState {
  settings: BvSettings
  notice: string | null
}

export type SetAction =
  | { type: 'set'; key: 'degree'; value: number }
  | { type: 'set'; key: 'noise'; value: number }
  | { type: 'set'; key: 'n'; value: number }
  | { type: 'set'; key: 'seed'; value: number }
export type BvAction = SetAction | { type: 'reseed'; seed: number }

export function createInitialState(): BvState {
  return { settings: { ...DEFAULTS }, notice: null }
}

const validSeed = (v: number) => Number.isInteger(v) && v >= 0 && v <= SEED_MAX
const SEED_NOTICE = `Seed must be a whole number from 0 to ${SEED_MAX.toLocaleString('en-US')}.`

export function bvReducer(state: BvState, action: BvAction): BvState {
  const s = state.settings
  const next = (settings: BvSettings): BvState => ({ settings, notice: null })
  if (action.type === 'reseed') return validSeed(action.seed) ? next({ ...s, seed: action.seed }) : { ...state, notice: SEED_NOTICE }
  switch (action.key) {
    case 'degree': {
      if (!Number.isFinite(action.value)) return state
      const degree = Math.min(MAX_DEGREE, Math.max(0, Math.round(action.value)))
      return degree === s.degree ? state : next({ ...s, degree })
    }
    case 'noise':
      return !(NOISES as readonly number[]).includes(action.value) || action.value === s.noise ? state : next({ ...s, noise: action.value })
    case 'n':
      return !(SIZES as readonly number[]).includes(action.value) || action.value === s.n ? state : next({ ...s, n: action.value })
    case 'seed':
      if (!validSeed(action.value)) return { ...state, notice: SEED_NOTICE }
      return action.value === s.seed ? state : next({ ...s, seed: action.value })
  }
}

/** The fixed design: x_i = (i + 0.5) / n. */
export function designXs(n: number): Float64Array {
  return Float64Array.from({ length: n }, (_, i) => (i + 0.5) / n)
}

/** Data set j: y_i = f(x_i) + noise x Z_i, Z from createRng(intervalSeed(seed, j)), one draw per point in order. */
export function dataSet(n: number, noise: number, seed: number, j: number): Float64Array {
  const xs = designXs(n)
  const rng = createRng(intervalSeed(seed, j))
  return Float64Array.from(xs, (x) => truth(x) + noise * normal(rng))
}

/** Nodes for integrals over x in [0, 1]: exact for polynomials up to degree 79. */
export const QUAD = gaussLegendre(40)

/** The integral over [0, 1] of g, by QUAD. */
export function integrate(g: (x: number) => number): number {
  let s = 0
  for (let k = 0; k < QUAD.nodes.length; k++) s += QUAD.weights[k] * g(QUAD.nodes[k])
  return s
}

const qrCache = new Map<string, Qr>()
function qrOf(n: number, degree: number): Qr {
  const key = `${n}|${degree}`
  let q = qrCache.get(key)
  if (!q) {
    q = householderQr(designMatrix(designXs(n), degree), n, degree + 1)
    qrCache.set(key, q)
  }
  return q
}

/** Training error: the mean squared residual over the data set's own points. */
export function trainingError(coef: ArrayLike<number>, ys: ArrayLike<number>): number {
  const xs = designXs(ys.length)
  let s = 0
  for (let i = 0; i < xs.length; i++) s += (ys[i] - polyval(coef, xs[i])) ** 2
  return s / xs.length
}

/** Test error: the expected squared error at a new point, x uniform on [0, 1] and y = f(x) + noise:
 * noise^2 + the integral of (f - fit)^2. */
export function testError(coef: ArrayLike<number>, noise: number): number {
  return noise * noise + integrate((x) => (truth(x) - polyval(coef, x)) ** 2)
}

export interface Theory {
  degree: number
  /** Integral of (f - the average fit)^2; the average fit is the fit to the noiseless values f(x_i). */
  bias2: number
  /** Integral of the variance of the fit: noise^2 times the integral of h'(X'X)^-1 h. */
  variance: number
  /** noise^2 + bias2 + variance. */
  expectedTest: number
  /** Expected training error: the mean squared residual of the noiseless fit + noise^2 (n - p) / n. */
  expectedTrain: number
}

const theoryCache = new Map<string, Theory[]>()

/** The exact bias squared, variance and expected errors at every degree 0 to MAX_DEGREE. Cached. */
export function theoryByDegree(n: number, noise: number): Theory[] {
  const key = `${n}|${noise}`
  const hit = theoryCache.get(key)
  if (hit) return hit
  const xs = designXs(n)
  const fx = Float64Array.from(xs, truth)
  const out = DEGREES.map((degree): Theory => {
    const q = qrOf(n, degree)
    const mean = qrSolve(q, fx)
    const bias2 = integrate((x) => (truth(x) - polyval(mean, x)) ** 2)
    const variance = noise * noise * integrate((x) => leverageAt(q, x))
    let rss = 0
    for (let i = 0; i < n; i++) rss += (fx[i] - polyval(mean, xs[i])) ** 2
    return {
      degree,
      bias2,
      variance,
      expectedTest: noise * noise + bias2 + variance,
      expectedTrain: rss / n + (noise * noise * (n - degree - 1)) / n,
    }
  })
  theoryCache.set(key, out)
  return out
}

export interface YourData {
  xs: Float64Array
  ys: Float64Array
  /** Fit, training and test error of data set 0 at every degree. */
  fits: { degree: number; coef: Float64Array; train: number; test: number }[]
}

/** Data set 0 and its fit at every degree. */
export function yourData(settings: BvSettings): YourData {
  const { n, noise, seed } = settings
  const xs = designXs(n)
  const ys = dataSet(n, noise, seed, 0)
  const fits = DEGREES.map((degree) => {
    const coef = qrSolve(qrOf(n, degree), ys)
    return { degree, coef, train: trainingError(coef, ys), test: testError(coef, noise) }
  })
  return { xs, ys, fits }
}

export interface Repeats {
  /** Coefficients of the fits to data sets 0 .. REPEATS - 1 at the chosen degree. */
  coefs: Float64Array[]
  /** Estimates from those fits: bias^2 = integral of (f - mean fit)^2; variance = integral of the sample variance
   * (divisor REPEATS - 1) of the fits. */
  bias2: number
  variance: number
}

/** REPEATS data sets fitted at the chosen degree, and the bias^2 and variance they show. */
export function repeats(settings: BvSettings): Repeats {
  const { n, noise, seed, degree } = settings
  const q = qrOf(n, degree)
  const coefs: Float64Array[] = []
  for (let j = 0; j < REPEATS; j++) coefs.push(qrSolve(q, dataSet(n, noise, seed, j)))
  const p = degree + 1
  const mean = new Float64Array(p)
  for (const c of coefs) for (let k = 0; k < p; k++) mean[k] += c[k] / REPEATS
  const bias2 = integrate((x) => (truth(x) - polyval(mean, x)) ** 2)
  const variance = integrate((x) => {
    const m = polyval(mean, x)
    let s = 0
    for (const c of coefs) s += (polyval(c, x) - m) ** 2
    return s / (REPEATS - 1)
  })
  return { coefs, bias2, variance }
}

export interface BvReadouts {
  degree: number
  train: number
  test: number
  theory: Theory
  /** The degree with the smallest expected test error, and that error. */
  bestDegree: number
  bestTest: number
  simBias2: number
  simVariance: number
}

export function readouts(state: BvState): BvReadouts {
  const s = state.settings
  const mine = yourData(s).fits[s.degree]
  const th = theoryByDegree(s.n, s.noise)
  let best = th[0]
  for (const t of th) if (t.expectedTest < best.expectedTest) best = t
  const rep = repeats(s)
  return {
    degree: s.degree,
    train: mine.train,
    test: mine.test,
    theory: th[s.degree],
    bestDegree: best.degree,
    bestTest: best.expectedTest,
    simBias2: rep.bias2,
    simVariance: rep.variance,
  }
}

export const CURVE_POINTS = 201
/** The fit panel's y axis. */
export const FIT_Y: readonly [number, number] = [-2.5, 2.5]

export interface FitPicture {
  /** CURVE_POINTS evenly spaced x from 0 to 1. */
  xs: number[]
  truth: number[]
  /** The visitor's fit at the chosen degree. */
  fit: number[]
  /** Fits to data sets 1 .. SHOWN_FITS. */
  others: number[][]
  /** The average of the REPEATS fits. */
  mean: number[]
  points: { xs: number[]; ys: number[] }
}

export function fitPicture(state: BvState): FitPicture {
  const s = state.settings
  const mine = yourData(s)
  const rep = repeats(s)
  const xs = Array.from({ length: CURVE_POINTS }, (_, i) => i / (CURVE_POINTS - 1))
  const p = s.degree + 1
  const mean = new Float64Array(p)
  for (const c of rep.coefs) for (let k = 0; k < p; k++) mean[k] += c[k] / REPEATS
  const coef = mine.fits[s.degree].coef
  return {
    xs,
    truth: xs.map(truth),
    fit: xs.map((x) => polyval(coef, x)),
    others: rep.coefs.slice(1, SHOWN_FITS + 1).map((c) => xs.map((x) => polyval(c, x))),
    mean: xs.map((x) => polyval(mean, x)),
    points: { xs: Array.from(mine.xs), ys: Array.from(mine.ys) },
  }
}

export interface ErrorPicture {
  degrees: number[]
  /** log10 of each error at degrees 0 .. MAX_DEGREE, floored at yMin and capped at yMax. */
  train: number[]
  test: number[]
  expectedTest: number[]
  /** y axis in log10 units: whole numbers from floor(log10(noise^2)) - 2 to 2. */
  yMin: number
  yMax: number
}

export function errorPicture(state: BvState): ErrorPicture {
  const s = state.settings
  const mine = yourData(s)
  const th = theoryByDegree(s.n, s.noise)
  const yMin = Math.floor(Math.log10(s.noise * s.noise)) - 2
  const yMax = 2
  const lg = (v: number) => Math.min(yMax, Math.max(yMin, Math.log10(Math.max(v, 0))))
  return {
    degrees: [...DEGREES],
    train: mine.fits.map((f) => lg(f.train)),
    test: mine.fits.map((f) => lg(f.test)),
    expectedTest: th.map((t) => lg(t.expectedTest)),
    yMin,
    yMax,
  }
}
