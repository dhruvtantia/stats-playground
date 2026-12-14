// Sampling distribution of the mean (C2): draw sample means from a source distribution or a stored finite population,
// the theory they are compared with (PROJECT.md 4.3.1, 4.3.3), and the Kolmogorov distance to the normal curve (4.3.4).
// Sample mean i is a pure function of (source, n, replace, seed, i): it uses its own generator createRng(intervalSeed(seed, i)),
// as the confidence interval tool does (D47), so runs are reproducible and do not depend on how they are batched.
import { createRng, type Rng } from './rng'
import { mean, variance } from './descriptive'
import { normalCdf } from './distributions'
import { makePopulation, sampleWithReplacement, sampleWithoutReplacement, type Draw } from './sampling'
import { intervalSeed, populationSeed } from './simulate-ci'
import { SOURCES, type SourceId } from './sources'

/** Where samples come from. */
export interface CltSource {
  /** Infinity: draw from the distribution. Finite: sample the stored population of N values. */
  N: number
  /** The stored population when N is finite; null when N is Infinity. */
  values: Float64Array | null
  /** The distribution's sampler when N is Infinity; null when N is finite. */
  draw: Draw | null
  /** The distribution's moments, or the stored population's own (divisor N). */
  mean: number
  sd: number
  /** NaN when every value is the same. */
  skewness: number
  /** NaN when every value is the same. */
  excessKurtosis: number
}

/** Theory for the mean of n draws (PROJECT.md 4.3.1, 4.3.3). */
export interface MeanTheory {
  mean: number
  /** sigma / sqrt(n), times sqrt((N - n) / (N - 1)) without replacement from a finite population. */
  sd: number
  /** gamma / sqrt(n) for independent draws; null without replacement from a finite population, or when gamma is NaN. */
  skewness: number | null
  /** kappa / n for independent draws; null without replacement from a finite population, or when kappa is NaN. */
  excessKurtosis: number | null
}

function centralMoments(xs: ArrayLike<number>): { m2: number; m3: number; m4: number } | null {
  const mu = mean(xs)
  const n = xs.length
  let same = true
  for (let i = 1; i < n; i++) {
    if (xs[i] !== xs[0]) {
      same = false
      break
    }
  }
  if (same) return null
  let s2 = 0
  let s3 = 0
  let s4 = 0
  for (let i = 0; i < n; i++) {
    const d = xs[i] - mu
    const d2 = d * d
    s2 += d2
    s3 += d2 * d
    s4 += d2 * d2
  }
  return { m2: s2 / n, m3: s3 / n, m4: s4 / n }
}

/** Moment skewness m3 / m2^(3/2), divisor n. Throws on an empty array; NaN when every value is the same. */
export function skewness(xs: ArrayLike<number>): number {
  const c = centralMoments(xs)
  return c === null ? NaN : c.m3 / c.m2 ** 1.5
}

/** Moment excess kurtosis m4 / m2^2 - 3, divisor n. Throws on an empty array; NaN when every value is the same. */
export function excessKurtosis(xs: ArrayLike<number>): number {
  const c = centralMoments(xs)
  return c === null ? NaN : c.m4 / (c.m2 * c.m2) - 3
}

function sourceOf(id: SourceId) {
  if (!Object.hasOwn(SOURCES, id)) throw new RangeError(`unknown source ${id}`)
  return SOURCES[id]
}

/** The distribution itself: N = Infinity, theoretical moments. */
export function distributionSource(id: SourceId): CltSource {
  const d = sourceOf(id)
  return { N: Infinity, values: null, draw: d.draw, mean: d.mean, sd: d.sd, skewness: d.skewness, excessKurtosis: d.excessKurtosis }
}

/** A stored finite population (a copy of the values); its moments use divisor N. */
export function populationSource(values: ArrayLike<number>): CltSource {
  const N = values.length
  if (N < 2) throw new RangeError(`a population needs at least 2 values, got ${N}`)
  const v = Float64Array.from(values)
  return { N, values: v, draw: null, mean: mean(v), sd: Math.sqrt(variance(v, 0)), skewness: skewness(v), excessKurtosis: excessKurtosis(v) }
}

/** N = Infinity: the distribution. Finite N: N values drawn once from it with populationSeed(seed), then fixed (D5). */
export function makeCltSource(id: SourceId, N: number, seed: number): CltSource {
  const d = sourceOf(id)
  const pseed = populationSeed(seed)
  if (N === Infinity) return distributionSource(id)
  if (!(Number.isInteger(N) && N >= 2)) throw new RangeError(`N must be Infinity or an integer >= 2, got ${N}`)
  return populationSource(makePopulation(d.draw, N, pseed))
}

/** The mean of one sample of n values. `replace` is ignored when N is Infinity. */
export function sampleMean(source: CltSource, n: number, replace: boolean, rng: Rng): number {
  if (source.values === null) {
    if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`n must be an integer >= 1, got ${n}`)
    const draw = source.draw as Draw
    const xs: number[] = new Array(n)
    for (let j = 0; j < n; j++) xs[j] = draw(rng)
    return mean(xs)
  }
  return mean(replace ? sampleWithReplacement(source.values, n, rng) : sampleWithoutReplacement(source.values, n, rng))
}

/** Sample mean number i of a run: sampleMean with its own generator createRng(intervalSeed(seed, i)) (D47). */
export function meanAt(source: CltSource, n: number, replace: boolean, seed: number, i: number): number {
  return sampleMean(source, n, replace, createRng(intervalSeed(seed, i)))
}

/** Sample means number start, start + 1, ..., start + k - 1 of a run. */
export function sampleMeans(source: CltSource, n: number, replace: boolean, seed: number, start: number, k: number): Float64Array {
  if (!(Number.isInteger(start) && start >= 0)) throw new RangeError(`start must be an integer >= 0, got ${start}`)
  if (!(Number.isInteger(k) && k >= 0)) throw new RangeError(`k must be an integer >= 0, got ${k}`)
  const out = new Float64Array(k)
  for (let j = 0; j < k; j++) out[j] = meanAt(source, n, replace, seed, start + j)
  return out
}

/** Mean, SD, skewness and excess kurtosis of the mean of n draws from the source (PROJECT.md 4.3.1, 4.3.3). */
export function meanTheory(source: CltSource, n: number, replace: boolean): MeanTheory {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`n must be an integer >= 1, got ${n}`)
  const N = source.N
  if (!(N === Infinity || (Number.isInteger(N) && N >= 2))) throw new RangeError(`N must be Infinity or an integer >= 2, got ${N}`)
  const independent = N === Infinity || replace
  if (!independent && n > N) throw new RangeError(`without replacement n must be at most N, got n=${n}, N=${N}`)
  const f = independent ? 1 : Math.sqrt((N - n) / (N - 1))
  return {
    mean: source.mean,
    sd: (source.sd / Math.sqrt(n)) * f,
    skewness: independent && Number.isFinite(source.skewness) ? source.skewness / Math.sqrt(n) : null,
    excessKurtosis: independent && Number.isFinite(source.excessKurtosis) ? source.excessKurtosis / n : null,
  }
}

/** Kolmogorov distance sup |F_m(x) - F(x)| between the empirical CDF of xs and a continuous CDF. Does not change xs. */
export function ksDistance(xs: ArrayLike<number>, cdf: (x: number) => number): number {
  const m = xs.length
  if (m === 0) throw new RangeError('ksDistance needs at least one value')
  const sorted = Float64Array.from(xs).sort()
  let d = 0
  for (let i = 0; i < m; i++) {
    const f = cdf(sorted[i])
    d = Math.max(d, (i + 1) / m - f, f - i / m)
  }
  return d
}

/** Kolmogorov distance between the empirical CDF of xs and N(mu, sd^2). */
export function ksDistanceToNormal(xs: ArrayLike<number>, mu: number, sd: number): number {
  if (!Number.isFinite(mu)) throw new RangeError(`mu must be finite, got ${mu}`)
  if (!(Number.isFinite(sd) && sd > 0)) throw new RangeError(`sd must be finite and > 0, got ${sd}`)
  return ksDistance(xs, (x) => normalCdf(x, mu, sd))
}

/** 1.358 / sqrt(m): the distance m values from the curve itself exceed about 5% of the time (PROJECT.md 4.3.4). */
export function ksCritical(m: number): number {
  if (!(Number.isInteger(m) && m >= 1)) throw new RangeError(`m must be an integer >= 1, got ${m}`)
  return 1.358 / Math.sqrt(m)
}
