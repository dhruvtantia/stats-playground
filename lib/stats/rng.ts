// Seeded random number generator (PROJECT.md D28).
// Algorithm: sfc32 (Chris Doty-Humphrey, PractRand 0.94), four 32-bit words a, b, c, d (d is a counter).
// Seeding: a = 0, b = seed, c = 0, d = 1, then 12 outputs are discarded (PractRand sfc32::seed).
// nextInt uses rejection sampling (no modulo bias); normal uses Box-Muller (cosine branch).

export interface Rng {
  /** Uniform double in [0, 1): nextUint32() / 2^32. Never 1. */
  next(): number
  /** Raw generator output: an integer in [0, 2^32 - 1]. */
  nextUint32(): number
  /** Uniform integer in [0, k), without modulo bias. k must be an integer, 1 <= k <= 2^32. */
  nextInt(k: number): number
}

const TWO32 = 4294967296

/** sfc32 generator seeded from a 32-bit unsigned integer (D28). */
export function createRng(seed: number): Rng {
  if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) {
    throw new RangeError(`seed must be an integer from 0 to 4294967295, got ${seed}`)
  }
  let a = 0
  let b = seed | 0
  let c = 0
  let d = 1

  const step = (): number => {
    const t = (a + b + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (((c << 21) | (c >>> 11)) + t) | 0
    return t >>> 0
  }

  for (let i = 0; i < 12; i++) step()

  const nextUint32 = step
  return {
    next: () => nextUint32() / TWO32,
    nextUint32,
    nextInt(k: number): number {
      if (!Number.isInteger(k) || k < 1 || k > TWO32) {
        throw new RangeError(`k must be an integer from 1 to 4294967296, got ${k}`)
      }
      const limit = TWO32 - (TWO32 % k)
      for (;;) {
        const u = nextUint32()
        if (u < limit) return u % k
      }
    },
  }
}

/** One standard normal draw by the Box-Muller transform; uses exactly two rng.next() calls. */
export function normal(rng: Rng): number {
  const u1 = rng.next()
  const u2 = rng.next()
  return Math.sqrt(-2 * Math.log(1 - u1)) * Math.cos(2 * Math.PI * u2)
}
