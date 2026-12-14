import { niceTicks, scaleLinear } from '@/lib/figures/scale'
import { Axis, pct } from './Axis'

export type HistogramProps = {
  edges: readonly number[]
  counts: readonly number[]
  title: string
  density?: { xs: readonly number[]; ys: readonly number[] }
  normalize?: 'count' | 'density'
  height?: number
  domain?: readonly [number, number]
  xLabel?: string
  curveLabel?: string
  showYAxis?: boolean
  /** Denominator for density mode; default the sum of counts. Pass the full count when some values lie beyond the edges. */
  total?: number
}

/** SVG coordinates rounded to 0.01, so server and browser render identical attributes (no hydration mismatch). */
const px = (v: number) => v.toFixed(2)

const TOP = 16
const BOTTOM = 44

export function Histogram({
  edges,
  counts,
  title,
  density,
  normalize,
  height = 240,
  domain,
  xLabel,
  curveLabel,
  showYAxis = false,
  total: totalProp,
}: HistogramProps) {
  if (counts.length !== edges.length - 1) {
    throw new Error(`Histogram: counts has ${counts.length} entries, expected ${edges.length - 1}`)
  }
  if (density && density.xs.length !== density.ys.length) {
    throw new Error('Histogram: density xs and ys must have the same length')
  }
  const mode = normalize ?? (density ? 'density' : 'count')
  const H = TOP + height + BOTTOM
  const total = totalProp ?? counts.reduce((a, b) => a + b, 0)
  const heights = counts.map((c, i) =>
    mode === 'count' ? c : total === 0 ? 0 : c / (total * (edges[i + 1] - edges[i])),
  )
  const rawMax = Math.max(0, ...heights, ...(density ? density.ys : []))
  const yMax = rawMax === 0 ? 1 : rawMax * 1.08
  const y = scaleLinear([0, yMax], [TOP + height, TOP])
  const dom: readonly [number, number] = domain ?? [edges[0], edges[edges.length - 1]]
  const x = scaleLinear([dom[0], dom[1]], [0, 100])
  const base = `hist-${title.replace(/\W+/g, '-')}`
  const titleId = `${base}-title`

  let peakIndex = 0
  if (density) {
    density.ys.forEach((v, i) => {
      if (v > density.ys[peakIndex]) peakIndex = i
    })
  }

  return (
    <div className="px-6">
      <svg
        role="img"
        aria-labelledby={titleId}
        data-testid="histogram"
        className="block w-full overflow-visible"
        height={H}
      >
        <title id={titleId}>{title}</title>
        {heights.map((h, i) => (
          <rect
            key={i}
            data-bin={i}
            x={pct(x(edges[i]))}
            width={pct(x(edges[i + 1]) - x(edges[i]))}
            y={px(y(h))}
            height={px(y(0) - y(h))}
            className="fill-graphite/25 stroke-surface"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {density && density.xs.length > 0 ? (
          <svg
            x="0"
            y="0"
            width="100%"
            height={H}
            viewBox={`0 0 100 ${H}`}
            preserveAspectRatio="none"
            overflow="visible"
          >
            <path
              data-testid="density-curve"
              d={density.xs.map((xv, i) => `${i === 0 ? 'M' : 'L'} ${px(x(xv))} ${px(y(density.ys[i]))}`).join(' ')}
              fill="none"
              className="stroke-ink"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ) : null}
        {density && curveLabel && density.xs.length > 0 ? (
          <text
            x={pct(x(density.xs[peakIndex]))}
            dx={8}
            dy={-8}
            y={px(y(density.ys[peakIndex]))}
            className="fill-ink font-sans text-small"
          >
            {curveLabel}
          </text>
        ) : null}
        <Axis scale={x} orientation="bottom" position={TOP + height + 4} label={xLabel} />
        {showYAxis ? <Axis orientation="left" position={0} scale={y} ticks={niceTicks(0, yMax, 4)} /> : null}
      </svg>
    </div>
  )
}
