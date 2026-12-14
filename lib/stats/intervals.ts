// Confidence interval for a mean: z (sigma known), t, and z with s (the shortcut, shown as an error demo, D12).
// FPC: sigma-form for z, s-form for t and z with s (D4, PROJECT.md 4.1.4, 4.2.1). Pure formulas; coverage simulations are in B1.
import { normalQuantile, tQuantile } from './distributions'
import { fpcS, fpcSigma } from './sampling'

/** 'z': sigma known. 't': sigma unknown, Student t. 'z-with-s': the shortcut z with s (undercovers at small n). */
export type IntervalMethod = 'z' | 't' | 'z-with-s'

interface IntervalSetup {
  /** Sample mean. */
  xbar: number
  /** Sample size. */
  n: number
  /** Confidence level as a fraction, 0 < level < 1 (0.95, not 95). */
  level: number
  /** Population size; Infinity (the default) means an infinite population. */
  N?: number
  /** Sampling with replacement. Default false. Only matters when N is finite. */
  replace?: boolean
  /** Apply the finite population correction when it applies. Default true; false demonstrates the error. */
  fpc?: boolean
}

export type MeanIntervalInput =
  | (IntervalSetup & { method: 'z'; sigma: number })
  | (IntervalSetup & { method: 't' | 'z-with-s'; s: number })

export interface MeanInterval {
  lo: number
  hi: number
  halfWidth: number
  /** Standard error after the FPC factor: spread / sqrt(n) * f. */
  se: number
  /** Critical value: z(1 - alpha/2) or t(1 - alpha/2, n - 1). */
  crit: number
}

/** Confidence interval for a population mean from x-bar, n, sigma or s, level and the sampling setup. */
export function meanInterval(input: MeanIntervalInput): MeanInterval {
  const { xbar, n, level, method } = input
  const N = input.N ?? Infinity
  const replace = input.replace ?? false
  const fpc = input.fpc ?? true
  const spread = input.method === 'z' ? input.sigma : input.s

  if (!Number.isFinite(xbar)) throw new RangeError(`xbar must be finite, got ${xbar}`)
  if (!(level > 0 && level < 1)) throw new RangeError(`level must be in (0, 1), got ${level} (use 0.95, not 95)`)
  const minN = method === 'z' ? 1 : 2
  if (!Number.isInteger(n) || n < minN) throw new RangeError(`n must be an integer >= ${minN} for method ${method}, got ${n}`)
  if (N !== Infinity && (!Number.isInteger(N) || N < 2)) throw new RangeError(`N must be Infinity or an integer >= 2, got ${N}`)
  if (N !== Infinity && !replace && n > N) {
    throw new RangeError(`without replacement n must be at most N, got n=${n}, N=${N}`)
  }
  if (!Number.isFinite(spread) || spread < 0) {
    throw new RangeError(`${method === 'z' ? 'sigma' : 's'} must be finite and >= 0, got ${spread}`)
  }

  const p = (1 + level) / 2
  const crit = method === 't' ? tQuantile(p, n - 1) : normalQuantile(p)
  let f = 1
  if (N !== Infinity && !replace && fpc) {
    f = method === 'z' ? fpcSigma(n, N) : fpcS(n, N)
  }
  const se = (spread / Math.sqrt(n)) * f
  const halfWidth = crit * se
  return { lo: xbar - halfWidth, hi: xbar + halfWidth, halfWidth, se, crit }
}
