// Power and sample size for t tests (PROJECT.md 4.5, decision D78).
// Noncentral t cdf: the Poisson-weighted incomplete-beta series of Lenth (1989, AS 243), summed directly over the
// window of j where the weights matter. Pdf: the identity used by R's dnt. Power counts both rejection tails.
import { logGamma, normalCdf, regIncBeta, tCdf, tQuantile } from './distributions'

export type TTestDesign = 'one-sample' | 'two-sample'
export type Alternative = 'two-sided' | 'greater'

export interface PowerSettings {
  design: TTestDesign
  alternative: Alternative
  /** Significance level, 0 < alpha < 1. */
  alpha: number
  /** Effect size: true mean difference divided by the SD (Cohen's d). */
  d: number
  /** Sample size: the whole sample (one-sample) or each group (two-sample). Integer >= 2. */
  n: number
}

function checkDfNcp(df: number, ncp: number): void {
  if (!Number.isFinite(df) || df <= 0) throw new RangeError(`df must be finite and > 0, got ${df}`)
  if (!Number.isFinite(ncp)) throw new RangeError(`ncp must be finite, got ${ncp}`)
}

/** P(T' <= t) for t >= 0 (series AS 243). */
function nctUpper(t: number, df: number, ncp: number): number {
  if (t === 0) return normalCdf(-ncp)
  const x = (t * t) / (t * t + df)
  const lambda = (ncp * ncp) / 2
  let sum = 0
  if (lambda > 0) {
    const spread = 10 * Math.sqrt(lambda) + 10
    const jLo = Math.max(0, Math.floor(lambda - spread))
    const jHi = Math.ceil(lambda + spread)
    const logLambda = Math.log(lambda)
    const logAbsNcp = Math.log(Math.abs(ncp))
    const sign = ncp < 0 ? -1 : 1
    for (let j = jLo; j <= jHi; j++) {
      const p = Math.exp(-lambda + j * logLambda - logGamma(j + 1))
      const q = sign * Math.exp(logAbsNcp - lambda + j * logLambda - logGamma(j + 1.5) - 0.5 * Math.LN2)
      sum += p * regIncBeta(x, j + 0.5, df / 2) + q * regIncBeta(x, j + 1, df / 2)
    }
  }
  return normalCdf(-ncp) + 0.5 * sum
}

/** P(T' <= t) for the noncentral t with df > 0 degrees of freedom and noncentrality ncp. */
export function noncentralTCdf(t: number, df: number, ncp: number): number {
  checkDfNcp(df, ncp)
  if (Number.isNaN(t)) return NaN
  if (ncp === 0) return tCdf(t, df)
  if (t === Infinity) return 1
  if (t === -Infinity) return 0
  const v = t >= 0 ? nctUpper(t, df, ncp) : 1 - nctUpper(-t, df, -ncp)
  return Math.min(1, Math.max(0, v))
}

/** Density of the noncentral t (the identity in R's dnt; the closed form at t = 0). */
export function noncentralTPdf(t: number, df: number, ncp: number): number {
  checkDfNcp(df, ncp)
  if (Number.isNaN(t)) return NaN
  if (!Number.isFinite(t)) return 0
  if (Math.abs(t) > Math.sqrt(df * Number.EPSILON)) {
    const v = (df / t) * (noncentralTCdf(t * Math.sqrt(1 + 2 / df), df + 2, ncp) - noncentralTCdf(t, df, ncp))
    return Math.max(0, v)
  }
  return Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * (Math.log(Math.PI) + Math.log(df) + ncp * ncp))
}

function checkSettings(s: PowerSettings): void {
  if (s.design !== 'one-sample' && s.design !== 'two-sample') throw new RangeError(`unknown design ${s.design}`)
  if (s.alternative !== 'two-sided' && s.alternative !== 'greater') throw new RangeError(`unknown alternative ${s.alternative}`)
  if (!(s.alpha > 0 && s.alpha < 1)) throw new RangeError(`alpha must be in (0, 1), got ${s.alpha}`)
  if (!Number.isFinite(s.d)) throw new RangeError(`d must be finite, got ${s.d}`)
  if (!Number.isInteger(s.n) || s.n < 2) throw new RangeError(`n must be an integer >= 2, got ${s.n}`)
}

/** Degrees of freedom: n - 1 (one sample) or 2n - 2 (two groups of n). */
export function tTestDf(design: TTestDesign, n: number): number {
  return design === 'one-sample' ? n - 1 : 2 * n - 2
}

/** Noncentrality of the t statistic: d sqrt(n) (one sample) or d sqrt(n / 2) (two groups of n). */
export function tTestNcp(design: TTestDesign, d: number, n: number): number {
  return design === 'one-sample' ? d * Math.sqrt(n) : d * Math.sqrt(n / 2)
}

/** The t test's critical value: t(1 - alpha/2, df) two-sided, t(1 - alpha, df) one-sided. Reject when T is beyond it. */
export function criticalT(design: TTestDesign, alternative: Alternative, alpha: number, n: number): number {
  const df = tTestDf(design, n)
  return tQuantile(alternative === 'two-sided' ? 1 - alpha / 2 : 1 - alpha, df)
}

/** Probability that the t test rejects H0 when the true standardised effect is d. Two-sided counts both tails. */
export function tTestPower(s: PowerSettings): number {
  checkSettings(s)
  const df = tTestDf(s.design, s.n)
  const ncp = tTestNcp(s.design, s.d, s.n)
  const crit = criticalT(s.design, s.alternative, s.alpha, s.n)
  const upper = 1 - noncentralTCdf(crit, df, ncp)
  const power = s.alternative === 'two-sided' ? upper + noncentralTCdf(-crit, df, ncp) : upper
  return Math.min(1, Math.max(0, power))
}

/** Smallest integer n (>= 2, <= nMax) whose power reaches the target; null when even nMax does not. */
export function sampleSizeForPower(s: Omit<PowerSettings, 'n'> & { power: number; nMax?: number }): number | null {
  const nMax = s.nMax ?? 100000
  if (!(s.power > 0 && s.power < 1)) throw new RangeError(`power must be in (0, 1), got ${s.power}`)
  if (!Number.isInteger(nMax) || nMax < 2) throw new RangeError(`nMax must be an integer >= 2, got ${nMax}`)
  const at = (n: number) => tTestPower({ design: s.design, alternative: s.alternative, alpha: s.alpha, d: s.d, n })
  if (at(2) >= s.power) return 2
  let lo = 2
  let hi = Math.min(4, nMax)
  while (at(hi) < s.power) {
    if (hi === nMax) return null
    lo = hi
    hi = Math.min(2 * hi, nMax)
  }
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (at(mid) >= s.power) hi = mid
    else lo = mid
  }
  return hi
}
