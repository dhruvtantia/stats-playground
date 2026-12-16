'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { canvasPlan, type CanvasDrawn } from '@/lib/figures/canvasPlan'
import { scaleLinear } from '@/lib/figures/scale'
import { palette } from '@/lib/design/tokens'
import { Axis, pct } from './Axis'

/** How one group of points is drawn. Groups differ in shape as well as colour (CLAUDE.md). */
export type PointStyle = { tone: 'ink' | 'graphite' | 'captured' | 'missed' | 'control'; shape: 'dot' | 'cross' | 'ring'; size: number }

export type CanvasPointsProps = {
  title: string
  xDomain: readonly [number, number]
  yDomain: readonly [number, number]
  /** Plot height in px; the width follows the container. */
  height: number
  xs: Float64Array
  ys: Float64Array
  /** Index into styles for each point. */
  groups: Uint8Array
  /** Points [0, count) are drawn; growing count draws only the new ones. */
  count: number
  styles: readonly PointStyle[]
  xLabel?: string
  yLabel?: string
  /** Change to force a full redraw (for example after a reset that reuses the arrays). */
  revision?: number
  /** Extra SVG over the points; sx gives a percent string, sy a px value inside the plot. */
  overlay?: (sx: (x: number) => string, sy: (y: number) => number) => ReactNode
}

const BOTTOM = 44

export function CanvasPoints(props: CanvasPointsProps) {
  const { title, xDomain, yDomain, height, xs, ys, groups, count, styles, xLabel, yLabel, revision = 0, overlay } = props
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawnRef = useRef<CanvasDrawn | null>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    // Measure on the next frame as well as on every resize: the first observation can be lost when the effect
    // mounts twice (Strict Mode) or the page starts hidden.
    const measure = () => setWidth(Math.round(box.getBoundingClientRect().width))
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    const frame = requestAnimationFrame(measure)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || width === 0) return
    const dpr = window.devicePixelRatio || 1
    const key = `${width}x${height}@${dpr}|${xDomain.join(',')}|${yDomain.join(',')}|${revision}`
    const plan = canvasPlan(drawnRef.current, key, count)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (plan.clear) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
    }
    const [x0, x1] = xDomain
    const [y0, y1] = yDomain
    for (let i = plan.from; i < plan.to; i++) {
      const xv = xs[i]
      const yv = ys[i]
      if (xv < x0 || xv > x1 || yv < y0 || yv > y1) continue
      const st = styles[groups[i]]
      const px = ((xv - x0) / (x1 - x0)) * width
      const py = height - ((yv - y0) / (y1 - y0)) * height
      const color = palette[st.tone]
      ctx.fillStyle = color
      ctx.strokeStyle = color
      ctx.lineWidth = 1.25
      if (st.shape === 'dot') {
        ctx.beginPath()
        ctx.arc(px, py, st.size, 0, 2 * Math.PI)
        ctx.fill()
      } else if (st.shape === 'ring') {
        ctx.beginPath()
        ctx.arc(px, py, st.size, 0, 2 * Math.PI)
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.moveTo(px - st.size, py - st.size)
        ctx.lineTo(px + st.size, py + st.size)
        ctx.moveTo(px - st.size, py + st.size)
        ctx.lineTo(px + st.size, py - st.size)
        ctx.stroke()
      }
    }
    drawnRef.current = { key, drawn: plan.to }
  }, [width, height, xDomain, yDomain, revision, count, xs, ys, groups, styles])

  const sx = scaleLinear(xDomain, [0, 100])
  const sy = scaleLinear(yDomain, [height, 0])
  return (
    <div className="pl-10 pr-6">
      <div ref={boxRef} className="relative" style={{ height: height + BOTTOM }}>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute left-0 top-0 w-full" style={{ height }} />
        <svg role="img" aria-labelledby={`${uid}-title`} data-testid="canvas-points" className="absolute inset-0 h-full w-full overflow-visible">
          <title id={`${uid}-title`}>{title}</title>
          {overlay ? overlay((v) => pct(sx(v)), (v) => sy(v)) : null}
          <Axis scale={sx} orientation="bottom" position={height + 4} label={xLabel} />
          <Axis scale={sy} orientation="left" position={0} />
          {yLabel ? (
            <text x={4} y={12} className="fill-graphite font-sans text-small">
              {yLabel}
            </text>
          ) : null}
        </svg>
      </div>
    </div>
  )
}
