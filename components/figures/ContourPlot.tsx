import { useId, useMemo, type ReactNode } from 'react'
import { contourSegments, type Grid } from '@/lib/figures/contour'
import { scaleLinear } from '@/lib/figures/scale'
import { Axis } from './Axis'

export type ContourPlotProps = {
  title: string
  grid: Grid
  levels: readonly number[]
  /** Plot height in px; the width follows the container. */
  height: number
  xLabel?: string
  yLabel?: string
  /** Extra marks drawn over the contours, in the plot's own units: x from 0 to 100, y from 0 (top) to height. */
  overlay?: (sx: (x: number) => number, sy: (y: number) => number) => ReactNode
}

const TOP = 8
const BOTTOM = 44
const f3 = (v: number) => v.toFixed(3)

export function ContourPlot({ title, grid, levels, height, xLabel, yLabel, overlay }: ContourPlotProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const paths = useMemo(() => {
    const sx = scaleLinear(grid.xDomain, [0, 100])
    const sy = scaleLinear(grid.yDomain, [height, 0])
    return levels.map((level) => {
      const seg = contourSegments(grid, level)
      let d = ''
      for (let k = 0; k < seg.length; k += 4) d += `M ${f3(sx(seg[k]))} ${f3(sy(seg[k + 1]))} L ${f3(sx(seg[k + 2]))} ${f3(sy(seg[k + 3]))} `
      return d.trim()
    })
  }, [grid, levels, height])
  const sx = scaleLinear(grid.xDomain, [0, 100])
  const sy = scaleLinear(grid.yDomain, [height, 0])
  const xAxis = scaleLinear(grid.xDomain, [0, 100])
  const yAxis = scaleLinear(grid.yDomain, [TOP + height, TOP])
  return (
    <div className="pl-10 pr-6">
      <svg role="img" aria-labelledby={`${uid}-title`} data-testid="contour-plot" className="block w-full overflow-visible" height={TOP + height + BOTTOM}>
        <title id={`${uid}-title`}>{title}</title>
        <svg x="0" y={TOP} width="100%" height={height} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" overflow="hidden">
          {paths.map((d, i) => (
            <path key={i} data-level={levels[i]} d={d} fill="none" className="stroke-graphite" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          ))}
          {overlay ? overlay(sx, sy) : null}
        </svg>
        <Axis scale={xAxis} orientation="bottom" position={TOP + height + 4} label={xLabel} />
        <Axis scale={yAxis} orientation="left" position={0} />
        {yLabel ? (
          <text x={4} y={TOP + 12} className="fill-graphite font-sans text-small">
            {yLabel}
          </text>
        ) : null}
      </svg>
    </div>
  )
}
