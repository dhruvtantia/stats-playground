// Confidence interval simulation (B1): draw one interval, run many, and the theory the readouts compare with.
// Every interval i is a pure function of (source, setup, seed, i): it uses its own generator createRng(intervalSeed(seed, i)), so runs are reproducible and do not depend on how they are batched (D47).
// Thresholds in the tests: PROJECT.md 4.2.4.
import { createRng, normal, type Rng } from './rng'
import { mean, sd } from './descriptive'
import { logGamma, normalQuantile, tCdf, tQuantile } from './distributions'
import { meanInterval, type IntervalMethod } from './intervals'
import { makePopulation, populationMoments, sampleWithoutReplacement, sampleWithReplacement, type Draw } from './sampling'

/** Population shapes offered by the tool (PROJECT.md 4.2.2). 'skewed' is exponential. */
export type Shape = 'normal' | 'skewed' | 'uniform'

/** Every shape is scaled to this mean and standard deviation (D48). */
export const SOURCE_MEAN = 50
export const SOURCE_SD = 10

/** One draw from each shape, mean 50 and SD 10. */
export const shapeDraws: Readonly<Record<Shape, Draw>> = {
  normal: (rng) => SOURCE_MEAN + SOURCE_SD * normal(rng),
  skewed: (rng) => SOURCE_MEAN - SOURCE_SD + SOURCE_SD * -Math.log(1 - rng.next()),
  uniform: (rng) => SOURCE_MEAN + SOURCE_SD * Math.sqrt(3) * (2 * rng.next() - 1),
}

/** Where samples come from. */
export interface Source {
  shape: Shape
  /** Infinity: draw from the distribution itself. Finite: sample a stored population of N values. */
  N: number
  /** The stored population when N is finite; null when N is Infinity. */
  values: Float64Array | null
  /** The truth the intervals try to capture: the distribution mean, or the stored population's own mean (D5). */
  mean: number
  /** Population SD: the distribution's, or the stored population's with divisor N. The z interval uses it as sigma. */
  sigma: number
}

/** The interval settings that do not depend on the source. */
export interface SimSetup {
  n: number
  /** Fraction, 0 < level < 1. */
  level: number
  method: IntervalMethod
  /** With replacement. Ignored when N is Infinity. */
  replace: boolean
  /** Apply the finite population correction when it applies (false demonstrates the error). */
  fpc: boolean
}

export interface DrawnInterval {
  lo: number
  hi: number
  xbar: number
  /** lo <= truth <= hi */
  captured: boolean
}
export interface SimInterval extends DrawnInterval {
  /** Position in the run, from 0. */
  index: number
}
export interface Tally {
  /** Intervals drawn. */
  m: number
  /** Intervals that captured the truth. */
  captured: number
  /** Sum of hi - lo. */
  widthSum: number
}

function checkUint32(name: string, v: number): void {
  if (!(Number.isInteger(v) && v >= 0 && v <= 4294967295)) {
    throw new RangeError(`${name} must be an integer from 0 to 4294967295, got ${v}`)
  }
}

function fmix32(h: number): number {
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

/** Seed of the generator used by interval i of a run with this seed (D47). */
export function intervalSeed(seed: number, i: number): number {
  checkUint32('seed', seed)
  checkUint32('i', i)
  return fmix32((seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0)
}

/** Seed of the generator that builds the stored population, kept apart from every interval seed. */
export function populationSeed(seed: number): number {
  checkUint32('seed', seed)
  return fmix32((seed ^ 0x5bd1e995) >>> 0)
}

/** Build a source: the distribution itself (N = Infinity) or a stored population of N values drawn from it. */
export function makeSource(shape: Shape, N: number, seed: number): Source {
  if (!(shape in shapeDraws)) throw new RangeError(`unknown shape ${shape}`)
  checkUint32('seed', seed)
  if (N === Infinity) return { shape, N, values: null, mean: SOURCE_MEAN, sigma: SOURCE_SD }
  if (!(Number.isInteger(N) && N >= 2)) throw new RangeError(`N must be Infinity or an integer >= 2, got ${N}`)
  const values = makePopulation(shapeDraws[shape], N, populationSeed(seed))
  const m = populationMoments(values)
  return { shape, N, values, mean: m.mean, sigma: Math.sqrt(m.sigma2) }
}

/** Draw one sample from the source with this generator and return its interval. */
export function drawInterval(source: Source, setup: SimSetup, rng: Rng): DrawnInterval {
  const { n, level, method, replace, fpc } = setup
  let xs: ArrayLike<number>
  if (source.values === null) {
    if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`n must be an integer >= 1, got ${n}`)
    const buf = new Float64Array(n)
    const draw = shapeDraws[source.shape]
    for (let j = 0; j < n; j++) buf[j] = draw(rng)
    xs = buf
  } else {
    xs = replace ? sampleWithReplacement(source.values, n, rng) : sampleWithoutReplacement(source.values, n, rng)
  }
  const xbar = mean(xs)
  const common = { xbar, n, level, N: source.N, replace, fpc }
  const r =
    method === 'z'
      ? meanInterval({ ...common, method, sigma: source.sigma })
      : meanInterval({ ...common, method, s: sd(xs, 1) })
  return { lo: r.lo, hi: r.hi, xbar, captured: r.lo <= source.mean && source.mean <= r.hi }
}

/** Interval number i of the run with this seed, on its own generator. */
export function intervalAt(source: Source, setup: SimSetup, seed: number, i: number): SimInterval {
  return { index: i, ...drawInterval(source, setup, createRng(intervalSeed(seed, i))) }
}

/** A tally with nothing counted yet. */
export function emptyTally(): Tally {
  return { m: 0, captured: 0, widthSum: 0 }
}

/** Field-wise sum of two tallies, as a new object. */
export function addTallies(a: Tally, b: Tally): Tally {
  return { m: a.m + b.m, captured: a.captured + b.captured, widthSum: a.widthSum + b.widthSum }
}

/** Draw intervals start .. start + k - 1, tally them all and keep the last `keep` (oldest first). */
export function runIntervals(
  source: Source,
  setup: SimSetup,
  seed: number,
  start: number,
  k: number,
  keep = 100,
): { tally: Tally; last: SimInterval[] } {
  if (!(Number.isInteger(start) && start >= 0)) throw new RangeError(`start must be an integer >= 0, got ${start}`)
  if (!(Number.isInteger(k) && k >= 0)) throw new RangeError(`k must be an integer >= 0, got ${k}`)
  if (!(Number.isInteger(keep) && keep >= 0)) throw new RangeError(`keep must be an integer >= 0, got ${keep}`)
  const tally = emptyTally()
  const last: SimInterval[] = []
  for (let i = start; i < start + k; i++) {
    const iv = intervalAt(source, setup, seed, i)
    tally.m += 1
    if (iv.captured) tally.captured += 1
    tally.widthSum += iv.hi - iv.lo
    if (i >= start + k - keep) last.push(iv)
  }
  return { tally, last }
}

/** The band around the confidence level that the observed coverage of m intervals should fall in about 95% of the time (4.2.5). */
export function coverageBand(level: number, m: number): { lo: number; hi: number; halfWidth: number } {
  if (!(level > 0 && level < 1)) throw new RangeError(`level must be in (0, 1), got ${level}`)
  if (!(Number.isInteger(m) && m >= 1)) throw new RangeError(`m must be an integer >= 1, got ${m}`)
  const halfWidth = 1.96 * Math.sqrt((level * (1 - level)) / m)
  return { lo: level - halfWidth, hi: level + halfWidth, halfWidth }
}

/** c4(n): E[s] = c4(n) sigma for a normal population. */
export function c4(n: number): number {
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`n must be an integer >= 2, got ${n}`)
  return Math.sqrt(2 / (n - 1)) * Math.exp(logGamma(n / 2) - logGamma((n - 1) / 2))
}

/** Expected interval width: exact for z, and for t and z-with-s on a normal population with N infinite; an approximation otherwise. */
export function expectedWidth(source: Pick<Source, 'N' | 'sigma'>, setup: SimSetup): number {
  const { n, level, method, replace, fpc } = setup
  const { N, sigma } = source
  if (!(level > 0 && level < 1)) throw new RangeError(`level must be in (0, 1), got ${level}`)
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`n must be an integer >= 2, got ${n}`)
  if (!(N === Infinity || (Number.isInteger(N) && N >= 2))) {
    throw new RangeError(`N must be Infinity or an integer >= 2, got ${N}`)
  }
  if (N !== Infinity && !replace && n > N) {
    throw new RangeError(`without replacement n must be at most N, got n=${n}, N=${N}`)
  }
  if (!(Number.isFinite(sigma) && sigma >= 0)) throw new RangeError(`sigma must be finite and >= 0, got ${sigma}`)
  const p = (1 + level) / 2
  const finiteWithout = N !== Infinity && !replace
  if (method === 'z') {
    const f = finiteWithout && fpc ? Math.sqrt((N - n) / (N - 1)) : 1
    return (2 * normalQuantile(p) * sigma * f) / Math.sqrt(n)
  }
  const crit = method === 't' ? tQuantile(p, n - 1) : normalQuantile(p)
  const sigmaS = finiteWithout ? sigma * Math.sqrt(N / (N - 1)) : sigma
  const f = finiteWithout && fpc ? Math.sqrt(1 - n / N) : 1
  return (2 * crit * c4(n) * sigmaS * f) / Math.sqrt(n)
}

/** Exact coverage of the "z with s" interval on a normal population: 2 tCdf(z, n - 1) - 1 (unrounded z, D31). */
export function zWithSCoverage(n: number, level: number): number {
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`n must be an integer >= 2, got ${n}`)
  if (!(level > 0 && level < 1)) throw new RangeError(`level must be in (0, 1), got ${level}`)
  return 2 * tCdf(normalQuantile((1 + level) / 2), n - 1) - 1
}
