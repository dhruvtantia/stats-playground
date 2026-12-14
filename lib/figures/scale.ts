export type LinearScale = ((x: number) => number) & {
  readonly domain: readonly [number, number]
  readonly range: readonly [number, number]
  invert: (y: number) => number
}

export function scaleLinear(
  domain: readonly [number, number],
  range: readonly [number, number],
): LinearScale {
  const [d0, d1] = domain
  const [r0, r1] = range
  const fn = (x: number): number => (d0 === d1 ? (r0 + r1) / 2 : r0 + ((x - d0) / (d1 - d0)) * (r1 - r0))
  const invert = (y: number): number => (r0 === r1 ? d0 : d0 + ((y - r0) / (r1 - r0)) * (d1 - d0))
  return Object.assign(fn, { domain, range, invert })
}

const EPS = 1e-9

export function niceTicks(min: number, max: number, count: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
    throw new RangeError(`niceTicks needs finite min <= max, got ${min}, ${max}`)
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError(`niceTicks needs an integer count >= 1, got ${count}`)
  }
  if (min === max) return [min]
  const raw = (max - min) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const r = raw / mag
  const nice = r <= 1 + EPS ? 1 : r <= 2 + EPS ? 2 : r <= 5 + EPS ? 5 : 10
  const step = nice * mag
  const start = Math.floor(min / step + EPS) * step
  const end = Math.ceil(max / step - EPS) * step
  const decimals = Math.max(0, -Math.floor(Math.log10(step) + EPS))
  const n = Math.round((end - start) / step)
  return Array.from({ length: n + 1 }, (_, i) => Number((start + i * step).toFixed(decimals)))
}
