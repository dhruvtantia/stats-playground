// Sampling with and without replacement from a finite population. Without replacement: Floyd's algorithm, O(n) (D6, D32).
// FPC: sigma-form when sigma is known, s-form when s is used (D4, PROJECT.md 4.1.4).
// Var(xbar) without replacement = (sigma^2/n)(N-n)/(N-1), sigma^2 with divisor N.
import { createRng, type Rng } from './rng'
import { mean, variance } from './descriptive'

/** Draws one population value from a distribution, using only the given generator. */
export type Draw = (rng: Rng) => number

function checkN(n: number, N: number): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`n must be an integer >= 1, got ${n}`)
  if (!Number.isInteger(N) || N < 1 || N > 4294967296) {
    throw new RangeError(`N must be an integer from 1 to 4294967296, got ${N}`)
  }
}

/** n indices in [0, N), drawn independently (with replacement), in draw order. */
export function sampleIndicesWithReplacement(n: number, N: number, rng: Rng): number[] {
  checkN(n, N)
  const out: number[] = []
  for (let i = 0; i < n; i++) out.push(rng.nextInt(N))
  return out
}

/** n distinct indices in [0, N) (without replacement), Floyd's algorithm, O(n) time and memory. Order is not random. */
export function sampleIndicesWithoutReplacement(n: number, N: number, rng: Rng): number[] {
  checkN(n, N)
  if (n > N) throw new RangeError(`without replacement n must be at most N, got n=${n}, N=${N}`)
  const chosen = new Set<number>()
  const out: number[] = []
  for (let j = N - n; j <= N - 1; j++) {
    const t = rng.nextInt(j + 1)
    const pick = chosen.has(t) ? j : t
    chosen.add(pick)
    out.push(pick)
  }
  return out
}

/** n values from `values`, with replacement (N = values.length). */
export function sampleWithReplacement(values: ArrayLike<number>, n: number, rng: Rng): number[] {
  return sampleIndicesWithReplacement(n, values.length, rng).map((i) => values[i])
}

/** n values from `values`, without replacement (N = values.length). */
export function sampleWithoutReplacement(values: ArrayLike<number>, n: number, rng: Rng): number[] {
  return sampleIndicesWithoutReplacement(n, values.length, rng).map((i) => values[i])
}

function checkFpc(n: number, N: number, allowNAboveN = false): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`n must be an integer >= 1, got ${n}`)
  if (N !== Infinity && (!Number.isInteger(N) || N < 2)) {
    throw new RangeError(`N must be Infinity or an integer >= 2, got ${N}`)
  }
  if (!allowNAboveN && N !== Infinity && n > N) throw new RangeError(`n must be at most N, got n=${n}, N=${N}`)
}

/** FPC on the standard error when sigma is known: sqrt((N - n) / (N - 1)). 1 when N is Infinity. (D4) */
export function fpcSigma(n: number, N: number): number {
  checkFpc(n, N)
  if (N === Infinity) return 1
  return Math.sqrt((N - n) / (N - 1))
}

/** FPC on the standard error when s is used: sqrt(1 - n / N). 1 when N is Infinity. (D4) */
export function fpcS(n: number, N: number): number {
  checkFpc(n, N)
  if (N === Infinity) return 1
  return Math.sqrt(1 - n / N)
}

/** Var(xbar) = sigma2 / n, times (N - n) / (N - 1) when sampling without replacement from finite N. sigma2 has divisor N. */
export function varianceOfMean(opts: { sigma2: number; n: number; N: number; replace: boolean }): number {
  const { sigma2, n, N, replace } = opts
  if (!Number.isFinite(sigma2) || sigma2 < 0) throw new RangeError(`sigma2 must be finite and >= 0, got ${sigma2}`)
  checkFpc(n, N, replace)
  if (replace || N === Infinity) return sigma2 / n
  return (sigma2 / n) * ((N - n) / (N - 1))
}

/** A fixed finite population: N values from draw(createRng(seed)), in order. (D5) */
export function makePopulation(draw: Draw, N: number, seed: number): Float64Array {
  if (!Number.isInteger(N) || N < 1) throw new RangeError(`N must be an integer >= 1, got ${N}`)
  const rng = createRng(seed)
  const out = new Float64Array(N)
  for (let i = 0; i < N; i++) out[i] = draw(rng)
  return out
}

/** N, mean, sigma2 (divisor N) and S2 (divisor N - 1) of a stored population. */
export function populationMoments(values: ArrayLike<number>): { N: number; mean: number; sigma2: number; S2: number } {
  const N = values.length
  if (N < 2) throw new RangeError(`populationMoments needs at least 2 values, got ${N}`)
  return { N, mean: mean(values), sigma2: variance(values, 0), S2: variance(values, 1) }
}
