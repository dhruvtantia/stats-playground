// Descriptive statistics (PROJECT.md 4.1.2). The divisor is never implicit: callers pass ddof.

/** Arithmetic mean. Throws on an empty array. */
export function mean(xs: ArrayLike<number>): number {
  if (xs.length === 0) throw new RangeError('mean of an empty array is undefined')
  let sum = 0
  for (let i = 0; i < xs.length; i++) sum += xs[i]
  return sum / xs.length
}

/** Variance with divisor n - ddof: ddof 0 for a population (sigma^2), 1 for a sample (s^2). Two-pass. */
export function variance(xs: ArrayLike<number>, ddof: 0 | 1): number {
  if (ddof !== 0 && ddof !== 1) throw new RangeError(`ddof must be 0 or 1, got ${ddof}`)
  const n = xs.length
  if (n - ddof <= 0) {
    throw new RangeError(`variance with ddof=${ddof} needs at least ${ddof + 1} value(s), got ${n}`)
  }
  const m = mean(xs)
  let ss = 0
  for (let i = 0; i < n; i++) ss += (xs[i] - m) ** 2
  return ss / (n - ddof)
}

/** Square root of variance(xs, ddof). */
export function sd(xs: ArrayLike<number>, ddof: 0 | 1): number {
  return Math.sqrt(variance(xs, ddof))
}
