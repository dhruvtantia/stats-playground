import { niceTicks, scaleLinear } from '@/lib/figures/scale'
import { Axis, pct } from './Axis'

export type IntervalDatum = { id: string | number; lo: number; hi: number; captured: boolean }

export type IntervalStackProps = {
  intervals: readonly IntervalDatum[]
  truth: number
  domain: readonly [number, number]
  title: string
  maxRows?: number
  rowHeight?: number
  truthLabel?: string
  xLabel?: string
}

const TOP = 28
const BOTTOM = 44

export function IntervalStack({
  intervals,
  truth,
  domain,
  title,
  maxRows = 100,
  rowHeight = 6,
  truthLabel = 'True mean',
  xLabel,
}: IntervalStackProps) {
  const plotH = maxRows * rowHeight
  const H = TOP + plotH + BOTTOM
  const x = scaleLinear([domain[0], domain[1]], [0, 100])
  const px = (v: number) => pct(Math.min(100, Math.max(0, x(v))))
  const shown = intervals.slice(-maxRows).reverse()
  const capturedShown = shown.filter((d) => d.captured).length
  const base = `is-${title.replace(/\W+/g, '-')}`
  const titleId = `${base}-title`
  const descId = `${base}-desc`
  const cap = rowHeight / 2 - 0.5

  return (
    <div className="px-6">
      <svg
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        data-testid="interval-stack"
        className="block w-full overflow-visible"
        height={H}
      >
        <title id={titleId}>{title}</title>
        <desc id={descId}>{`${capturedShown} of ${shown.length} intervals shown capture the true mean.`}</desc>
        {shown.map((d, i) => {
          const y = TOP + (i + 0.5) * rowHeight
          return d.captured ? (
            <g key={d.id} data-captured="true">
              <line
                x1={px(d.lo)}
                x2={px(d.hi)}
                y1={y}
                y2={y}
                className="stroke-captured"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ) : (
            <g key={d.id} data-captured="false">
              <line
                x1={px(d.lo)}
                x2={px(d.hi)}
                y1={y}
                y2={y}
                className="stroke-missed"
                strokeWidth={3}
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={px(d.lo)}
                x2={px(d.lo)}
                y1={y - cap}
                y2={y + cap}
                className="stroke-missed"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={px(d.hi)}
                x2={px(d.hi)}
                y1={y - cap}
                y2={y + cap}
                className="stroke-missed"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )
        })}
        <line
          data-testid="truth-line"
          x1={px(truth)}
          x2={px(truth)}
          y1={TOP - 6}
          y2={TOP + plotH}
          className="stroke-ink"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
        <text x={px(truth)} y={TOP - 10} textAnchor="middle" className="fill-ink font-sans text-small">
          {truthLabel}
        </text>
        <Axis
          scale={x}
          orientation="bottom"
          position={TOP + plotH + 4}
          ticks={niceTicks(domain[0], domain[1], 5)}
          label={xLabel}
        />
      </svg>
    </div>
  )
}
