export function equalWidthEdges(min: number, max: number, bins: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
    throw new RangeError(`equalWidthEdges needs finite min <= max, got ${min}, ${max}`)
  }
  if (!Number.isInteger(bins) || bins < 1) {
    throw new RangeError(`equalWidthEdges needs an integer bins >= 1, got ${bins}`)
  }
  const lo = min === max ? min - 0.5 : min
  const hi = min === max ? max + 0.5 : max
  const w = (hi - lo) / bins
  const edges = Array.from({ length: bins + 1 }, (_, i) => lo + i * w)
  edges[bins] = hi
  return edges
}

export function binCounts(values: readonly number[], edges: readonly number[]): number[] {
  if (edges.length < 2) throw new RangeError('binCounts needs at least 2 edges')
  for (let i = 1; i < edges.length; i++) {
    if (!(edges[i] > edges[i - 1])) throw new RangeError('binCounts needs strictly increasing edges')
  }
  const k = edges.length - 1
  const counts = new Array<number>(k).fill(0)
  for (const v of values) {
    if (Number.isNaN(v) || v < edges[0] || v > edges[k]) {
      throw new RangeError(`binCounts: value ${v} is outside the edges`)
    }
    if (v === edges[k]) {
      counts[k - 1]++
      continue
    }
    // Largest i with edges[i] <= v.
    let lo = 0
    let hi = k
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (edges[mid] <= v) lo = mid
      else hi = mid
    }
    counts[lo]++
  }
  return counts
}
