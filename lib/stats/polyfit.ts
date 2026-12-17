// Polynomial least squares by Householder QR (PROJECT.md 4.9, decision D92). The normal equations X'X b = X'y square
// the condition number of X, which for monomials of degree 9 is already large; QR works on X itself.
// Polynomials are in t = 2x - 1, so x in [0, 1] maps to t in [-1, 1]: coefficient j multiplies t^j.
// Also: Gauss-Legendre nodes and weights on [0, 1], used to integrate squared errors over x exactly enough.

/** The design matrix, row-major n by (degree + 1): row i is 1, t_i, t_i^2, ..., t_i = 2 x_i - 1. */
export function designMatrix(xs: ArrayLike<number>, degree: number): Float64Array {
  checkDegree(degree)
  const p = degree + 1
  const a = new Float64Array(xs.length * p)
  for (let i = 0; i < xs.length; i++) {
    const t = 2 * xs[i] - 1
    let v = 1
    for (let j = 0; j < p; j++) {
      a[i * p + j] = v
      v *= t
    }
  }
  return a
}

function checkDegree(degree: number): void {
  if (!Number.isInteger(degree) || degree < 0) throw new RangeError(`degree must be an integer >= 0, got ${degree}`)
}

/** A Householder QR factorisation of an n by p matrix (n >= p): R's diagonal, R above it, the reflectors below. */
export interface Qr {
  n: number
  p: number
  /** Row-major n by p. Above the diagonal: R. On and below the diagonal of column k: the reflector v_k. */
  a: Float64Array
  /** R's diagonal. */
  rdiag: Float64Array
  /** v_k' v_k for each reflector. */
  vv: Float64Array
}

/** Householder QR of the row-major n by p matrix a (copied). Throws RangeError when a column is (numerically) zero
 * after the earlier reflections, that is when the matrix does not have full column rank. */
export function householderQr(matrix: ArrayLike<number>, n: number, p: number): Qr {
  if (!(Number.isInteger(n) && Number.isInteger(p) && p >= 1 && n >= p)) throw new RangeError(`need integers n >= p >= 1, got ${n}, ${p}`)
  if (matrix.length !== n * p) throw new RangeError(`matrix has ${matrix.length} entries, expected ${n * p}`)
  const a = Float64Array.from(matrix)
  const rdiag = new Float64Array(p)
  const vv = new Float64Array(p)
  for (let k = 0; k < p; k++) {
    let norm = 0
    for (let i = k; i < n; i++) norm = Math.hypot(norm, a[i * p + k])
    if (norm === 0) throw new RangeError(`column ${k} is linearly dependent on the earlier columns`)
    const alpha = a[k * p + k] > 0 ? -norm : norm
    a[k * p + k] -= alpha
    let s2 = 0
    for (let i = k; i < n; i++) s2 += a[i * p + k] ** 2
    for (let j = k + 1; j < p; j++) {
      let s = 0
      for (let i = k; i < n; i++) s += a[i * p + k] * a[i * p + j]
      const f = (2 * s) / s2
      for (let i = k; i < n; i++) a[i * p + j] -= f * a[i * p + k]
    }
    rdiag[k] = alpha
    vv[k] = s2
  }
  return { n, p, a, rdiag, vv }
}

/** The least-squares coefficients b minimising |y - X b|, from the QR of X: R b = (Q'y)[0..p). */
export function qrSolve(qr: Qr, ys: ArrayLike<number>): Float64Array {
  const { n, p, a, rdiag, vv } = qr
  if (ys.length !== n) throw new RangeError(`ys has ${ys.length} entries, expected ${n}`)
  const z = Float64Array.from(ys)
  for (let k = 0; k < p; k++) {
    let s = 0
    for (let i = k; i < n; i++) s += a[i * p + k] * z[i]
    const f = (2 * s) / vv[k]
    for (let i = k; i < n; i++) z[i] -= f * a[i * p + k]
  }
  const b = new Float64Array(p)
  for (let k = p - 1; k >= 0; k--) {
    let s = z[k]
    for (let j = k + 1; j < p; j++) s -= a[k * p + j] * b[j]
    b[k] = s / rdiag[k]
  }
  return b
}

/** h' (X'X)^-1 h for h = (1, t, t^2, ...) at x, from the QR of X: |R^-T h|^2. Times sigma^2, the variance of a
 * least-squares fit at x when the noise has SD sigma. */
export function leverageAt(qr: Qr, x: number): number {
  const { p, a, rdiag } = qr
  const t = 2 * x - 1
  const z = new Float64Array(p)
  let h = 1
  let out = 0
  for (let k = 0; k < p; k++) {
    let s = h
    for (let j = 0; j < k; j++) s -= a[j * p + k] * z[j]
    z[k] = s / rdiag[k]
    out += z[k] * z[k]
    h *= t
  }
  return out
}

/** Least-squares polynomial of this degree through (xs, ys): its coefficients in t = 2x - 1. */
export function polyfit(xs: ArrayLike<number>, ys: ArrayLike<number>, degree: number): Float64Array {
  return qrSolve(householderQr(designMatrix(xs, degree), xs.length, degree + 1), ys)
}

/** The polynomial with these coefficients (in t = 2x - 1) at x, by Horner's rule. */
export function polyval(coef: ArrayLike<number>, x: number): number {
  const t = 2 * x - 1
  let v = 0
  for (let j = coef.length - 1; j >= 0; j--) v = v * t + coef[j]
  return v
}

/** Gauss-Legendre rule with m nodes on [0, 1] (Newton on the Legendre polynomial, Numerical Recipes 4.6): exact for
 * polynomials of degree up to 2m - 1. Nodes increasing; weights sum to 1. */
export function gaussLegendre(m: number): { nodes: Float64Array; weights: Float64Array } {
  if (!Number.isInteger(m) || m < 1) throw new RangeError(`m must be an integer >= 1, got ${m}`)
  const nodes = new Float64Array(m)
  const weights = new Float64Array(m)
  for (let i = 0; i < Math.ceil(m / 2); i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (m + 0.5))
    let dp = 0
    for (let iter = 0; iter < 100; iter++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= m; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      dp = (m * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / dp
      z -= dz
      if (Math.abs(dz) < 1e-16) break
    }
    // z is a root of P_m on [-1, 1], largest first; map to [0, 1].
    const w = 1 / ((1 - z * z) * dp * dp)
    nodes[i] = (1 - z) / 2
    nodes[m - 1 - i] = (1 + z) / 2
    weights[i] = w
    weights[m - 1 - i] = w
  }
  return { nodes, weights }
}
