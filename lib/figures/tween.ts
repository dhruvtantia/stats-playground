// Pure helpers for the reshaping tween (F2, decision D74).

/** 1 - (1 - t)^3 for t clamped to [0, 1]. */
export function easeOutCubic(t: number): number {
  const u = Math.min(1, Math.max(0, t))
  return 1 - (1 - u) ** 3
}

/** a + (b - a) t element by element. Throws when the lengths differ. */
export function lerpArrays(a: ArrayLike<number>, b: ArrayLike<number>, t: number): number[] {
  if (a.length !== b.length) throw new RangeError(`lerpArrays needs equal lengths, got ${a.length} and ${b.length}`)
  const out = new Array<number>(a.length)
  for (let i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * t
  return out
}
