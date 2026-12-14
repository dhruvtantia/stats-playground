import { niceTicks, type LinearScale } from '@/lib/figures/scale'

export const pct = (x: number) => `${x.toFixed(3)}%`
export const defaultTickFormat = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 6 })

export type AxisProps = {
  scale: LinearScale
  orientation: 'bottom' | 'left'
  position: number
  ticks?: readonly number[]
  format?: (v: number) => string
  label?: string
  tickSize?: number
}

export function Axis({
  scale,
  orientation,
  position,
  ticks,
  format = defaultTickFormat,
  label,
  tickSize = 6,
}: AxisProps) {
  const lo = Math.min(...scale.domain)
  const hi = Math.max(...scale.domain)
  const tol = (hi - lo) * 1e-9
  const shown = (ticks ?? niceTicks(lo, hi, 5)).filter((t) => t >= lo - tol && t <= hi + tol)

  return (
    <g
      data-axis={orientation}
      className="fill-graphite stroke-graphite font-sans text-small tabular-nums"
    >
      {orientation === 'bottom' ? (
        <>
          <line x1="0%" x2="100%" y1={position} y2={position} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {shown.map((t) => (
            <g key={t}>
              <line
                x1={pct(scale(t))}
                x2={pct(scale(t))}
                y1={position}
                y2={position + tickSize}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
              <text x={pct(scale(t))} y={position + tickSize + 14} textAnchor="middle" stroke="none">
                {format(t)}
              </text>
            </g>
          ))}
          {label ? (
            <text x="100%" y={position + tickSize + 32} textAnchor="end" stroke="none">
              {label}
            </text>
          ) : null}
        </>
      ) : (
        <>
          <line
            x1={position}
            x2={position}
            y1={scale.range[0]}
            y2={scale.range[1]}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
          {shown.map((t) => (
            <g key={t}>
              <line
                x1={position - tickSize}
                x2={position}
                y1={scale(t)}
                y2={scale(t)}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
              <text x={position - tickSize - 4} y={scale(t)} dy="0.32em" textAnchor="end" stroke="none">
                {format(t)}
              </text>
            </g>
          ))}
        </>
      )}
    </g>
  )
}
