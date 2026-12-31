// One sample of real data (T1, PROJECT.md 4.2.7, D120): summary, t interval, one-sample t test, the confidence curve and a
// shape check. The interval formula itself is meanInterval (A4.6); this file adds what the "Your data" mode needs.
import { mean, sd } from './descriptive'
import { tCdf } from './distributions'
import { meanInterval } from './intervals'

export interface Summary {
  n: number
  mean: number
  /** Sample standard deviation, divisor n - 1. */
  sd: number
  /** Standard error of the mean, sd / sqrt(n). */
  se: number
}

export interface TInterval {
  level: number
  mean: number
  lo: number
  hi: number
  /** Margin of error: crit * se. */
  margin: number
  crit: number
  df: number
}

/** Summary from a typed mean, sample standard deviation and n. */
export function summaryFrom(m: number, s: number, n: number): Summary {
  if (!Number.isFinite(m)) throw new RangeError(`mean must be finite, got ${m}`)
  if (!(Number.isFinite(s) && s >= 0)) throw new RangeError(`sd must be finite and >= 0, got ${s}`)
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`n must be an integer >= 2, got ${n}`)
  return { n, mean: m, sd: s, se: s / Math.sqrt(n) }
}

function allEqual(xs: readonly number[]): boolean {
  return xs.every((x) => x === xs[0])
}

/** Summary of a sample of at least 2 values. */
export function summarise(xs: readonly number[]): Summary {
  if (xs.length < 2) throw new RangeError(`a sample needs at least 2 values, got ${xs.length}`)
  // Equal values such as 0.1, 0.1, 0.1 leave rounding dust in the mean and s; their spread is exactly 0.
  if (allEqual(xs)) return summaryFrom(xs[0], 0, xs.length)
  return summaryFrom(mean(xs), sd(xs, 1), xs.length)
}

/** Two-sided t interval for the mean. Level 0 is allowed and is the mean itself: the point where the curve starts. */
export function tInterval(s: Summary, level: number): TInterval {
  if (!(level >= 0 && level < 1)) throw new RangeError(`level must be in [0, 1), got ${level} (use 0.95, not 95)`)
  const base = { level, mean: s.mean, df: s.n - 1 }
  if (level === 0) return { ...base, lo: s.mean, hi: s.mean, margin: 0, crit: 0 }
  const r = meanInterval({ method: 't', xbar: s.mean, s: s.sd, n: s.n, level })
  return { ...base, lo: r.lo, hi: r.hi, margin: r.halfWidth, crit: r.crit }
}

/** Two-sided one-sample t test of the hypothesis that the population mean is `value`. */
export function tTest(s: Summary, value: number): { t: number; df: number; p: number } {
  if (!Number.isFinite(value)) throw new RangeError(`value must be finite, got ${value}`)
  if (s.se === 0) throw new RangeError('every value is equal, so t is undefined')
  const df = s.n - 1
  const t = (s.mean - value) / s.se
  // The lower tail keeps its accuracy when p is tiny; 1 - cdf would not.
  return { t, df, p: Math.min(1, 2 * tCdf(-Math.abs(t), df)) }
}

/** The level whose interval has `value` exactly on one end: 1 - p(value). */
export function levelEndingAt(s: Summary, value: number): number {
  return 1 - tTest(s, value).p
}

/** The interval's two ends at each level: the confidence curve. It is not a probability distribution for the mean. */
export function confidenceCurve(s: Summary, levels: readonly number[]): { level: number; lo: number; hi: number }[] {
  return levels.map((level) => {
    const { lo, hi } = tInterval(s, level)
    return { level, lo, hi }
  })
}

/** Sample quantile, R's default (type 7): linear between order statistics. */
export function quantile7(xs: readonly number[], p: number): number {
  if (xs.length === 0) throw new RangeError('quantile of an empty array is undefined')
  if (!(p >= 0 && p <= 1)) throw new RangeError(`p must be in [0, 1], got ${p}`)
  const sorted = [...xs].sort((a, b) => a - b)
  const h = (sorted.length - 1) * p
  const i = Math.floor(h)
  return i + 1 < sorted.length ? sorted[i] + (h - i) * (sorted[i + 1] - sorted[i]) : sorted[i]
}

/** Adjusted sample skewness G1. null under 3 values or when every value is equal. */
export function skewness(xs: readonly number[]): number | null {
  const n = xs.length
  if (n < 3 || allEqual(xs)) return null
  const m = mean(xs)
  let m2 = 0
  let m3 = 0
  for (const x of xs) {
    m2 += (x - m) ** 2
    m3 += (x - m) ** 3
  }
  return ((m3 / n) / (m2 / n) ** 1.5) * (Math.sqrt(n * (n - 1)) / (n - 2))
}

/** Conventions, not a test (4.2.7): below this n the t interval leans on the population being roughly normal. */
export const SHAPE_N = 30
export const SKEW_LIMIT = 1

export interface ShapeCheck {
  n: number
  skew: number | null
  /** |G1| above SKEW_LIMIT. */
  skewed: boolean
  /** Tukey's fences, 1.5 interquartile ranges beyond the quartiles. */
  fences: [number, number]
  /** Values outside the fences, in the order they were entered. */
  outside: number[]
  /** True when n is under SHAPE_N and the sample is skewed or has a value outside the fences. */
  warn: boolean
}

export function shapeCheck(xs: readonly number[]): ShapeCheck {
  const n = xs.length
  const q1 = quantile7(xs, 0.25)
  const q3 = quantile7(xs, 0.75)
  const reach = 1.5 * (q3 - q1)
  const fences: [number, number] = [q1 - reach, q3 + reach]
  const outside = xs.filter((x) => x < fences[0] || x > fences[1])
  const skew = skewness(xs)
  const skewed = skew !== null && Math.abs(skew) > SKEW_LIMIT
  return { n, skew, skewed, fences, outside, warn: n < SHAPE_N && (skewed || outside.length > 0) }
}
