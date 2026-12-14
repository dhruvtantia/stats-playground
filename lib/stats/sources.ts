// Source distributions for the central limit theorem tool (C1): a sampler and the theoretical moments of each (PROJECT.md 4.3.2).
// Every sampler uses only the generator it is given, in the order written here, so a run is reproducible from its seed.
// Choice of sources: Q6 adopted (D55).
import { normal } from './rng'
import { normalCdf } from './distributions'
import type { Draw } from './sampling'

/** The source distributions offered by the tool (PROJECT.md 4.3.2). */
export type SourceId = 'uniform' | 'exponential' | 'bernoulli' | 'lognormal'

/** Display and menu order. */
export const SOURCE_IDS: readonly SourceId[] = ['uniform', 'exponential', 'bernoulli', 'lognormal']

/** Success probability of the Bernoulli source the tool offers. */
export const BERNOULLI_P = 0.1

export interface SourceDistribution {
  id: SourceId
  /** One draw, using only the given generator. */
  draw: Draw
  mean: number
  variance: number
  /** Square root of the variance. */
  sd: number
  skewness: number
  /** Kurtosis minus 3 (0 for a normal distribution). */
  excessKurtosis: number
  /** Smallest and largest possible value; Infinity when unbounded. */
  support: readonly [number, number]
  /** True when the only values are 0 and 1. */
  discrete: boolean
  /** P(X <= x). */
  cdf: (x: number) => number
}

const E = Math.E

const uniform: SourceDistribution = {
  id: 'uniform',
  draw: (rng) => rng.next(),
  mean: 0.5,
  variance: 1 / 12,
  sd: Math.sqrt(1 / 12),
  skewness: 0,
  excessKurtosis: -1.2,
  support: [0, 1],
  discrete: false,
  cdf: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x),
}

const exponential: SourceDistribution = {
  id: 'exponential',
  draw: (rng) => -Math.log(1 - rng.next()),
  mean: 1,
  variance: 1,
  sd: 1,
  skewness: 2,
  excessKurtosis: 6,
  support: [0, Infinity],
  discrete: false,
  cdf: (x) => (x <= 0 ? 0 : -Math.expm1(-x)),
}

const lognormal: SourceDistribution = {
  id: 'lognormal',
  draw: (rng) => Math.exp(normal(rng)),
  mean: Math.exp(0.5),
  variance: (E - 1) * E,
  sd: Math.sqrt((E - 1) * E),
  skewness: (E + 2) * Math.sqrt(E - 1),
  excessKurtosis: E ** 4 + 2 * E ** 3 + 3 * E ** 2 - 6,
  support: [0, Infinity],
  discrete: false,
  cdf: (x) => (x <= 0 ? 0 : normalCdf(Math.log(x))),
}

/** Bernoulli(p): 1 with probability p, else 0. Throws RangeError unless 0 < p < 1. */
export function bernoulli(p: number): SourceDistribution {
  if (!(p > 0 && p < 1)) throw new RangeError(`p must be in (0, 1), got ${p}`)
  const q = p * (1 - p)
  return {
    id: 'bernoulli',
    draw: (rng) => (rng.next() < p ? 1 : 0),
    mean: p,
    variance: q,
    sd: Math.sqrt(q),
    skewness: (1 - 2 * p) / Math.sqrt(q),
    excessKurtosis: (1 - 6 * q) / q,
    support: [0, 1],
    discrete: true,
    cdf: (x) => (x < 0 ? 0 : x < 1 ? 1 - p : 1),
  }
}

/** The four sources of the tool: uniform(0, 1), exponential(1), Bernoulli(0.1), lognormal(0, 1). */
export const SOURCES: Readonly<Record<SourceId, SourceDistribution>> = {
  uniform,
  exponential,
  bernoulli: bernoulli(BERNOULLI_P),
  lognormal,
}
