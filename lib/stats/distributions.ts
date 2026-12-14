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
