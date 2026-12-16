// Normal distribution. erfc: series (A&S 7.1.6) for |x| < 1.5, continued fraction (A&S 7.1.14) otherwise,
// as in CPython 3.2-3.12 mathmodule.c. Quantile: Wichura AS241 (1988), PPND16. Decision D29.

const SQRT_PI = Math.sqrt(Math.PI)
const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI)
const ERF_SERIES_TERMS = 25
const ERFC_CONTFRAC_TERMS = 50

/** erf(x) by the power series, for |x| < 1.5. */
function erfSeries(x: number): number {
  const x2 = x * x
  let acc = 0
  let fk = ERF_SERIES_TERMS + 0.5
  for (let i = 0; i < ERF_SERIES_TERMS; i++) {
    acc = 2 + (x2 * acc) / fk
    fk = fk - 1
  }
  return (acc * x * Math.exp(-x2)) / SQRT_PI
}

/** erfc(x) by the continued fraction, for x >= 1.5. */
function erfcContfrac(x: number): number {
  if (x >= 30) return 0
  const x2 = x * x
  let a = 0
  let da = 0.5
  let p = 1
  let pLast = 0
  let q = da + x2
  let qLast = 1
  for (let i = 0; i < ERFC_CONTFRAC_TERMS; i++) {
    a = a + da
    da = da + 2
    const b = da + x2
    const pNew = b * p - a * pLast
    pLast = p
    p = pNew
    const qNew = b * q - a * qLast
    qLast = q
    q = qNew
  }
  return ((p / q) * x * Math.exp(-x2)) / SQRT_PI
}

/** Complementary error function erfc(x) = 1 - erf(x). NaN in, NaN out. */
export function erfc(x: number): number {
  if (Number.isNaN(x)) return Number.NaN
  const ax = Math.abs(x)
  if (ax < 1.5) return 1 - erfSeries(x)
  const cf = erfcContfrac(ax)
  return x > 0 ? cf : 2 - cf
}

function checkMeanSd(mean: number, sd: number): void {
  if (!Number.isFinite(mean)) throw new RangeError(`mean must be finite, got ${mean}`)
  if (!Number.isFinite(sd) || sd <= 0) throw new RangeError(`sd must be finite and > 0, got ${sd}`)
}

/** Density of N(mean, sd^2) at x. */
export function normalPdf(x: number, mean = 0, sd = 1): number {
  checkMeanSd(mean, sd)
  const z = (x - mean) / sd
  return (INV_SQRT_2PI * Math.exp(-0.5 * z * z)) / sd
}

/** P(X <= x) for X ~ N(mean, sd^2). */
export function normalCdf(x: number, mean = 0, sd = 1): number {
  checkMeanSd(mean, sd)
  const z = (x - mean) / sd
  return 0.5 * erfc(-z / Math.SQRT2)
}

// AS241 PPND16 coefficients, c0 first (Wichura 1988, as in CPython 3.14 statistics.py).
const A = [
  3.387132872796366608e0, 1.3314166789178437745e2, 1.9715909503065514427e3, 1.3731693765509461125e4,
  4.5921953931549871457e4, 6.7265770927008700853e4, 3.3430575583588128105e4, 2.5090809287301226727e3,
]
const B = [
  1.0, 4.2313330701600911252e1, 6.871870074920579083e2, 5.3941960214247511077e3,
  2.1213794301586595867e4, 3.930789580009271061e4, 2.8729085735721942674e4, 5.226495278852854561e3,
]
const C = [
  1.42343711074968357734e0, 4.6303378461565452959e0, 5.7694972214606914055e0, 3.64784832476320460504e0,
  1.27045825245236838258e0, 2.4178072517745061177e-1, 2.27238449892691845833e-2, 7.7454501427834140764e-4,
]
const D = [
  1.0, 2.05319162663775882187e0, 1.6763848301838038494e0, 6.8976733498510000455e-1,
  1.4810397642748007459e-1, 1.51986665636164571966e-2, 5.475938084995344946e-4, 1.05075007164441684324e-9,
]
const E = [
  6.6579046435011037772e0, 5.4637849111641143699e0, 1.7848265399172913358e0, 2.9656057182850489123e-1,
  2.6532189526576123093e-2, 1.2426609473880784386e-3, 2.71155556874348757815e-5, 2.01033439929228813265e-7,
]
const F = [
  1.0, 5.9983220655588793769e-1, 1.3692988092273580531e-1, 1.48753612908506148525e-2,
  7.868691311456132591e-4, 1.8463183175100546818e-5, 1.4215117583164458887e-7, 2.04426310338993978564e-15,
]

function horner(c: number[], r: number): number {
  return ((((((c[7] * r + c[6]) * r + c[5]) * r + c[4]) * r + c[3]) * r + c[2]) * r + c[1]) * r + c[0]
}

/** Inverse of normalCdf: the x with P(X <= x) = p, for 0 < p < 1 (Wichura AS241). */
export function normalQuantile(p: number, mean = 0, sd = 1): number {
  checkMeanSd(mean, sd)
  if (!(p > 0 && p < 1)) throw new RangeError(`p must be in (0, 1), got ${p}`)
  const q = p - 0.5
  if (Math.abs(q) <= 0.425) {
    const r = 0.180625 - q * q
    const x = (q * horner(A, r)) / horner(B, r)
    return mean + sd * x
  }
  let r = q <= 0 ? p : 1 - p
  r = Math.sqrt(-Math.log(r))
  let x: number
  if (r <= 5) {
    r = r - 1.6
    x = horner(C, r) / horner(D, r)
  } else {
    r = r - 5
    x = horner(E, r) / horner(F, r)
  }
  if (q < 0) x = -x
  return mean + sd * x
}

// Student t. ln Γ: Lanczos g=7 n=9. I_x(a,b): continued fraction A&S 26.5.8, modified Lentz (Numerical Recipes 6.4).
// tCdf via P(T > t) = I_x(df/2, 1/2)/2, x = df/(df+t^2). tQuantile: doubling bracket then bisection. Decision D30.

const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
]
const FPMIN = 1e-300
const EPS = 1e-15
const MAXIT = 10000

/** ln Γ(x) for x > 0 (Lanczos, g = 7, 9 coefficients). */
export function logGamma(x: number): number {
  if (!Number.isFinite(x) || x <= 0) throw new RangeError(`x must be finite and > 0, got ${x}`)
  return logGammaRaw(x)
}

function logGammaRaw(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGammaRaw(1 - x)
  const xm = x - 1
  let s = LANCZOS[0]
  for (let i = 1; i <= 8; i++) s += LANCZOS[i] / (xm + i)
  const t = xm + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (xm + 0.5) * Math.log(t) - t + Math.log(s)
}

function betacf(x: number, a: number, b: number): number {
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < FPMIN) d = FPMIN
  d = 1 / d
  let h = d
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    h = h * d * c
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
    d = 1 + aa * d
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h = h * del
    if (Math.abs(del - 1) <= EPS) return h
  }
  throw new Error('regIncBeta: continued fraction did not converge')
}

function ibeta(x: number, y: number, a: number, b: number): number {
  if (x === 0) return 0
  if (y === 0) return 1
  const lnFront = logGammaRaw(a + b) - logGammaRaw(a) - logGammaRaw(b) + a * Math.log(x) + b * Math.log(y)
  const front = Math.exp(lnFront)
  if (x < (a + 1) / (a + b + 2)) return (front * betacf(x, a, b)) / a
  return 1 - (front * betacf(y, b, a)) / b
}

/** Regularized incomplete beta I_x(a, b) for 0 <= x <= 1, a > 0, b > 0 (continued fraction, modified Lentz). */
export function regIncBeta(x: number, a: number, b: number): number {
  if (!(x >= 0 && x <= 1)) throw new RangeError(`x must be in [0, 1], got ${x}`)
  if (!Number.isFinite(a) || a <= 0) throw new RangeError(`a must be finite and > 0, got ${a}`)
  if (!Number.isFinite(b) || b <= 0) throw new RangeError(`b must be finite and > 0, got ${b}`)
  return ibeta(x, 1 - x, a, b)
}

/** Upper tail P(T > t) for t >= 0. */
function tTail(t: number, df: number): number {
  if (t === 0) return 0.5
  const s = t / Math.sqrt(df)
  let x: number
  let y: number
  if (s <= 1) {
    const s2 = s * s
    x = 1 / (1 + s2)
    y = s2 / (1 + s2)
  } else {
    const r = 1 / s
    const r2 = r * r
    x = r2 / (1 + r2)
    y = 1 / (1 + r2)
  }
  return 0.5 * ibeta(x, y, df / 2, 0.5)
}

function checkDf(df: number) {
  if (!Number.isFinite(df) || df <= 0) throw new RangeError(`df must be finite and > 0, got ${df}`)
}

/** P(T <= t) for Student t with df > 0 degrees of freedom (df may be non-integer). */
export function tCdf(t: number, df: number): number {
  checkDf(df)
  if (Number.isNaN(t)) return NaN
  return t >= 0 ? 1 - tTail(t, df) : tTail(-t, df)
}

/** Inverse of tCdf: the t with P(T <= t) = p, for 0 < p < 1. */
export function tQuantile(p: number, df: number): number {
  checkDf(df)
  if (!(p > 0 && p < 1)) throw new RangeError(`p must be in (0, 1), got ${p}`)
  if (p === 0.5) return 0
  const q = p < 0.5 ? p : 1 - p
  let lo = 0
  let hi = 1
  while (tTail(hi, df) > q) {
    lo = hi
    hi = 2 * hi
  }
  for (;;) {
    const mid = lo + (hi - lo) / 2
    if (mid <= lo || mid >= hi) break
    if (tTail(mid, df) > q) lo = mid
    else hi = mid
  }
  return p < 0.5 ? -hi : hi
}

// Part 3 (F1). Regularised incomplete gamma: series (x < a + 1) and continued fraction (Numerical Recipes 6.2,
// modified Lentz). Inverses of I_x(a, b) and P(a, x): bisection to adjacent doubles. Families as Distribution
// objects; discrete quantile = smallest integer k with cdf(k) >= p. Decision D73.

/** A probability distribution with fixed parameters. */
export interface Distribution {
  readonly kind: 'continuous' | 'discrete'
  /** Smallest and largest possible values; may be -Infinity or Infinity. */
  readonly support: readonly [number, number]
  /** Density (continuous) or probability mass (discrete; 0 at non-integers). NaN in, NaN out. */
  pdf(x: number): number
  /** P(X <= x). NaN in, NaN out. */
  cdf(x: number): number
  /** Continuous: the x with cdf(x) = p. Discrete: the smallest integer k with cdf(k) >= p. Needs 0 < p < 1. */
  quantile(p: number): number
  /** Infinity when the mean diverges to +Infinity; NaN when it is undefined. */
  readonly mean: number
  /** Infinity when the mean is finite but the variance diverges; NaN when the mean is not finite. */
  readonly variance: number
}

function checkPositive(name: string, v: number): void {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be finite and > 0, got ${v}`)
}

function checkFinite(name: string, v: number): void {
  if (!Number.isFinite(v)) throw new RangeError(`${name} must be finite, got ${v}`)
}

function checkP(p: number): void {
  if (!(p > 0 && p < 1)) throw new RangeError(`p must be in (0, 1), got ${p}`)
}

/** ln B(a, b) = ln Γ(a) + ln Γ(b) - ln Γ(a + b), for a, b > 0. */
export function logBeta(a: number, b: number): number {
  checkPositive('a', a)
  checkPositive('b', b)
  return logGammaRaw(a) + logGammaRaw(b) - logGammaRaw(a + b)
}

function gammaFront(a: number, x: number): number {
  return Math.exp(-x + a * Math.log(x) - logGammaRaw(a))
}

/** P(a, x) by its series, for x < a + 1. */
function gammaSeries(a: number, x: number): number {
  let ap = a
  let del = 1 / a
  let sum = del
  for (let n = 1; n <= MAXIT; n++) {
    ap += 1
    del *= x / ap
    sum += del
    if (Math.abs(del) < Math.abs(sum) * EPS) return sum * gammaFront(a, x)
  }
  throw new Error('regIncGamma: series did not converge')
}

/** Q(a, x) by its continued fraction (modified Lentz), for x >= a + 1. */
function gammaContFrac(a: number, x: number): number {
  let b = x + 1 - a
  let c = 1 / FPMIN
  let d = 1 / b
  let h = d
  for (let i = 1; i <= MAXIT; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = b + an / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) <= EPS) return gammaFront(a, x) * h
  }
  throw new Error('regIncGamma: continued fraction did not converge')
}

function checkGammaArgs(a: number, x: number): void {
  checkPositive('a', a)
  if (!(x >= 0)) throw new RangeError(`x must be >= 0, got ${x}`)
}

/** Regularised lower incomplete gamma P(a, x) = γ(a, x) / Γ(a), for a > 0, x >= 0 (x may be Infinity). */
export function regIncGammaP(a: number, x: number): number {
  checkGammaArgs(a, x)
  if (x === 0) return 0
  if (x === Infinity) return 1
  return x < a + 1 ? gammaSeries(a, x) : 1 - gammaContFrac(a, x)
}

/** Regularised upper incomplete gamma Q(a, x) = 1 - P(a, x), for a > 0, x >= 0 (x may be Infinity). */
export function regIncGammaQ(a: number, x: number): number {
  checkGammaArgs(a, x)
  if (x === 0) return 1
  if (x === Infinity) return 0
  return x < a + 1 ? 1 - gammaSeries(a, x) : gammaContFrac(a, x)
}

/** The x >= 0 with P(a, x) = p, for 0 < p < 1, a > 0 (doubling bracket, then bisection to adjacent doubles). */
export function regIncGammaPInv(p: number, a: number): number {
  checkP(p)
  checkPositive('a', a)
  let lo = 0
  let hi = Math.max(1, a)
  while (regIncGammaP(a, hi) < p) {
    lo = hi
    hi = 2 * hi
  }
  for (;;) {
    const mid = lo + (hi - lo) / 2
    if (mid <= lo || mid >= hi) break
    if (regIncGammaP(a, mid) < p) lo = mid
    else hi = mid
  }
  return hi
}

/** The x in [0, 1] with I_x(a, b) = p, for 0 < p < 1, a, b > 0 (bisection to adjacent doubles). */
export function regIncBetaInv(p: number, a: number, b: number): number {
  checkP(p)
  checkPositive('a', a)
  checkPositive('b', b)
  let lo = 0
  let hi = 1
  for (;;) {
    const mid = lo + (hi - lo) / 2
    if (mid <= lo || mid >= hi) break
    if (ibeta(mid, 1 - mid, a, b) < p) lo = mid
    else hi = mid
  }
  return hi
}

/** Smallest integer k in [lo + 1, hi] with cdf(k) >= p, given cdf(lo) < p <= cdf(hi). */
function integerQuantile(cdf: (k: number) => number, p: number, lo: number, hi: number): number {
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (cdf(mid) >= p) hi = mid
    else lo = mid
  }
  return hi
}

/** Normal with mean and standard deviation sd > 0. */
export function normalDist(mean: number, sd: number): Distribution {
  checkFinite('mean', mean)
  checkPositive('sd', sd)
  return {
    kind: 'continuous',
    support: [-Infinity, Infinity],
    pdf: (x) => normalPdf(x, mean, sd),
    cdf: (x) => normalCdf(x, mean, sd),
    quantile: (p) => normalQuantile(p, mean, sd),
    mean,
    variance: sd * sd,
  }
}

/** Student t with df > 0 degrees of freedom (df may be non-integer). */
export function tDist(df: number): Distribution {
  checkPositive('df', df)
  const logC = logGammaRaw((df + 1) / 2) - logGammaRaw(df / 2) - 0.5 * Math.log(df * Math.PI)
  return {
    kind: 'continuous',
    support: [-Infinity, Infinity],
    pdf: (x) => Math.exp(logC - ((df + 1) / 2) * Math.log1p((x * x) / df)),
    cdf: (x) => tCdf(x, df),
    quantile: (p) => tQuantile(p, df),
    mean: df > 1 ? 0 : NaN,
    variance: df > 2 ? df / (df - 2) : df > 1 ? Infinity : NaN,
  }
}

/** Gamma with shape k > 0 and scale θ > 0 (mean kθ). */
export function gammaDist(shape: number, scale: number): Distribution {
  checkPositive('shape', shape)
  checkPositive('scale', scale)
  const logNorm = logGammaRaw(shape) + Math.log(scale)
  return {
    kind: 'continuous',
    support: [0, Infinity],
    pdf: (x) => {
      if (Number.isNaN(x)) return NaN
      if (x < 0 || x === Infinity) return 0
      if (x === 0) return shape < 1 ? Infinity : shape === 1 ? 1 / scale : 0
      const z = x / scale
      return Math.exp((shape - 1) * Math.log(z) - z - logNorm)
    },
    cdf: (x) => {
      if (Number.isNaN(x)) return NaN
      return x <= 0 ? 0 : regIncGammaP(shape, x / scale)
    },
    quantile: (p) => scale * regIncGammaPInv(p, shape),
    mean: shape * scale,
    variance: shape * scale * scale,
  }
}

/** Chi-square with df > 0 degrees of freedom: gamma with shape df/2, scale 2. */
export function chiSquareDist(df: number): Distribution {
  checkPositive('df', df)
  return gammaDist(df / 2, 2)
}

/** Exponential with rate λ > 0 (mean 1/λ). */
export function exponentialDist(rate: number): Distribution {
  checkPositive('rate', rate)
  return {
    kind: 'continuous',
    support: [0, Infinity],
    pdf: (x) => (Number.isNaN(x) ? NaN : x < 0 ? 0 : rate * Math.exp(-rate * x)),
    cdf: (x) => (Number.isNaN(x) ? NaN : x <= 0 ? 0 : -Math.expm1(-rate * x)),
    quantile: (p) => {
      checkP(p)
      return -Math.log1p(-p) / rate
    },
    mean: 1 / rate,
    variance: 1 / (rate * rate),
  }
}

/** Beta with shapes a > 0 and b > 0, on [0, 1]. */
export function betaDist(a: number, b: number): Distribution {
  checkPositive('a', a)
  checkPositive('b', b)
  const lb = logBeta(a, b)
  const s = a + b
  return {
    kind: 'continuous',
    support: [0, 1],
    pdf: (x) => {
      if (Number.isNaN(x)) return NaN
      if (x < 0 || x > 1) return 0
      if (x === 0) return a < 1 ? Infinity : a === 1 ? b : 0
      if (x === 1) return b < 1 ? Infinity : b === 1 ? a : 0
      return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x) - lb)
    },
    cdf: (x) => {
      if (Number.isNaN(x)) return NaN
      return x <= 0 ? 0 : x >= 1 ? 1 : ibeta(x, 1 - x, a, b)
    },
    quantile: (p) => regIncBetaInv(p, a, b),
    mean: a / s,
    variance: (a * b) / (s * s * (s + 1)),
  }
}

/** F (Fisher-Snedecor) with d1 > 0 and d2 > 0 degrees of freedom. */
export function fDist(d1: number, d2: number): Distribution {
  checkPositive('d1', d1)
  checkPositive('d2', d2)
  const logC = 0.5 * d1 * Math.log(d1) + 0.5 * d2 * Math.log(d2) - logBeta(d1 / 2, d2 / 2)
  return {
    kind: 'continuous',
    support: [0, Infinity],
    pdf: (x) => {
      if (Number.isNaN(x)) return NaN
      if (x < 0 || x === Infinity) return 0
      if (x === 0) return d1 < 2 ? Infinity : d1 === 2 ? 1 : 0
      return Math.exp(logC + (0.5 * d1 - 1) * Math.log(x) - 0.5 * (d1 + d2) * Math.log(d2 + d1 * x))
    },
    cdf: (x) => {
      if (Number.isNaN(x)) return NaN
      if (x <= 0) return 0
      if (x === Infinity) return 1
      const u = d1 * x
      return ibeta(u / (u + d2), d2 / (u + d2), d1 / 2, d2 / 2)
    },
    quantile: (p) => {
      const q = regIncBetaInv(p, d1 / 2, d2 / 2)
      return q === 1 ? Infinity : (d2 * q) / (d1 * (1 - q))
    },
    mean: d2 > 2 ? d2 / (d2 - 2) : Infinity,
    variance: d2 > 4 ? (2 * d2 * d2 * (d1 + d2 - 2)) / (d1 * (d2 - 2) ** 2 * (d2 - 4)) : d2 > 2 ? Infinity : NaN,
  }
}

/** Cauchy with location x0 and scale γ > 0. Mean and variance undefined (NaN). */
export function cauchyDist(location: number, scale: number): Distribution {
  checkFinite('location', location)
  checkPositive('scale', scale)
  return {
    kind: 'continuous',
    support: [-Infinity, Infinity],
    pdf: (x) => {
      const z = (x - location) / scale
      return 1 / (Math.PI * scale * (1 + z * z))
    },
    cdf: (x) => 0.5 + Math.atan((x - location) / scale) / Math.PI,
    quantile: (p) => {
      checkP(p)
      return location + scale * Math.tan(Math.PI * (p - 0.5))
    },
    mean: NaN,
    variance: NaN,
  }
}

/** Lognormal: exp of N(mu, sigma^2), sigma > 0. */
export function lognormalDist(mu: number, sigma: number): Distribution {
  checkFinite('mu', mu)
  checkPositive('sigma', sigma)
  return {
    kind: 'continuous',
    support: [0, Infinity],
    pdf: (x) => (Number.isNaN(x) ? NaN : x <= 0 || x === Infinity ? 0 : normalPdf(Math.log(x), mu, sigma) / x),
    cdf: (x) => (Number.isNaN(x) ? NaN : x <= 0 ? 0 : normalCdf(Math.log(x), mu, sigma)),
    quantile: (p) => Math.exp(normalQuantile(p, mu, sigma)),
    mean: Math.exp(mu + (sigma * sigma) / 2),
    variance: Math.expm1(sigma * sigma) * Math.exp(2 * mu + sigma * sigma),
  }
}

/** Binomial: successes in n >= 1 independent trials (n an integer), each with probability p in [0, 1]. */
export function binomialDist(n: number, p: number): Distribution {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`n must be an integer >= 1, got ${n}`)
  if (!(p >= 0 && p <= 1)) throw new RangeError(`p must be in [0, 1], got ${p}`)
  const lgn = logGammaRaw(n + 1)
  const cdf = (x: number): number => {
    if (Number.isNaN(x)) return NaN
    const k = Math.floor(x)
    if (k < 0) return 0
    if (k >= n) return 1
    if (p === 0) return 1
    if (p === 1) return 0
    return ibeta(1 - p, p, n - k, k + 1)
  }
  return {
    kind: 'discrete',
    support: [0, n],
    pdf: (x) => {
      if (Number.isNaN(x)) return NaN
      if (!Number.isInteger(x) || x < 0 || x > n) return 0
      if (p === 0) return x === 0 ? 1 : 0
      if (p === 1) return x === n ? 1 : 0
      return Math.exp(lgn - logGammaRaw(x + 1) - logGammaRaw(n - x + 1) + x * Math.log(p) + (n - x) * Math.log1p(-p))
    },
    cdf,
    quantile: (q) => {
      checkP(q)
      return integerQuantile(cdf, q, -1, n)
    },
    mean: n * p,
    variance: n * p * (1 - p),
  }
}

/** Poisson with mean λ > 0. */
export function poissonDist(lambda: number): Distribution {
  checkPositive('lambda', lambda)
  const cdf = (x: number): number => {
    if (Number.isNaN(x)) return NaN
    if (x === Infinity) return 1
    const k = Math.floor(x)
    return k < 0 ? 0 : regIncGammaQ(k + 1, lambda)
  }
  return {
    kind: 'discrete',
    support: [0, Infinity],
    pdf: (x) => {
      if (Number.isNaN(x)) return NaN
      if (!Number.isInteger(x) || x < 0) return 0
      return Math.exp(x * Math.log(lambda) - lambda - logGammaRaw(x + 1))
    },
    cdf,
    quantile: (q) => {
      checkP(q)
      let lo = -1
      let hi = Math.max(1, Math.ceil(lambda))
      while (cdf(hi) < q) {
        lo = hi
        hi = 2 * hi
      }
      return integerQuantile(cdf, q, lo, hi)
    },
    mean: lambda,
    variance: lambda,
  }
}
