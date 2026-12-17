'use client'

import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { areaPolygon, interpolateAt, snapToStep } from '@/lib/figures/curve'
import { niceTicks, scaleLinear } from '@/lib/figures/scale'
import { useTween } from '@/lib/hooks/useTween'
import { Axis, defaultTickFormat, pct } from './Axis'

/** A sampled curve. xs increasing; ys in the same units as yMax. */
export type Curve = {
  id: string
  xs: readonly number[]
  ys: readonly number[]
  /** line (default): a density. stems: a probability mass at each x. */
  kind?: 'line' | 'stems'
  /** solid (default) Ink 2px, dashed Graphite 1.5px for a reference curve, or dotted Ink 2px (round dots). */
  style?: 'solid' | 'dashed' | 'dotted'
  /** Direct label, drawn above the curve at labelX. */
  label?: string
  labelX?: number
}

/** The area under one curve between from and to. Stems curves are not filled: their stems in range are drawn heavy. */
export type Shade = { curve: string; from: number; to: number; fill: 'bar' | 'hatch' | 'dots' }

/** A vertical line across the plot. */
export type Marker = { x: number; label?: string; dashed?: boolean }

/** A draggable vertical line (pointer and keyboard). */
export type Handle = {
  id: string
  x: number
  /** Accessible name, e.g. "Left end a". */
  label: string
  /** Short text by the knob, e.g. "a". */
  tag: string
  min: number
  max: number
  step: number
  format?: (x: number) => string
  onChange: (x: number) => void
}

export type CurveFigureProps = {
  /** Accessible description of the figure. */
  title: string
  domain: readonly [number, number]
  yMax: number
  /** Bottom of the y axis. Default 0; another value is for line curves only (shades and stems assume 0). */
  yMin?: number
  curves: readonly Curve[]
  shades?: readonly Shade[]
  markers?: readonly Marker[]
  handles?: readonly Handle[]
  /** Plot height in px. Default 240. */
  height?: number
  xLabel?: string
  xTicks?: readonly number[]
  xFormat?: (v: number) => string
  showYAxis?: boolean
  yTicks?: readonly number[]
  yFormat?: (v: number) => string
  /** Tween value changes (default true). Reduced motion always jumps. */
  tween?: boolean
}

const TOP = 28
const BOTTOM = 44
/** Fixed decimals keep server and browser attributes identical (no hydration mismatch). */
const f3 = (v: number) => v.toFixed(3)
const f5 = (v: number) => v.toFixed(5)

export function CurveFigure({
  title,
  domain,
  yMax,
  yMin = 0,
  curves,
  shades = [],
  markers = [],
  handles = [],
  height = 240,
  xLabel,
  xTicks,
  xFormat = defaultTickFormat,
  showYAxis = false,
  yTicks,
  yFormat,
  tween = true,
}: CurveFigureProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)

  // Tween yMax and every curve's heights together; a new domain or a new set of curves jumps.
  const target = useMemo(() => [yMax, ...curves.flatMap((c) => c.ys)], [yMax, curves])
  const key = `${domain[0]},${domain[1]}|${curves.map((c) => `${c.id}:${c.kind ?? 'line'}:${c.xs.length}:${c.xs[0]}:${c.xs[c.xs.length - 1]}`).join('|')}`
  const shown = useTween(target, tween ? key : `${key}|${target.join(',')}`)
  const yTop = shown[0]
  const shownYs: (readonly number[])[] = []
  let offset = 1
  for (const c of curves) {
    shownYs.push(shown.slice(offset, offset + c.ys.length))
    offset += c.ys.length
  }

  const x = scaleLinear(domain, [0, 100])
  const y = scaleLinear([yMin, yTop], [TOP + height, TOP])
  const H = TOP + height + BOTTOM
  const titleId = `${uid}-title`
  const yIn = (v: number) => Math.max(TOP - 2, y(v)) // stems and labels never leave the top of the plot by more than 2px

  const valueAt = (clientX: number) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r || r.width === 0) return domain[0]
    return domain[0] + ((clientX - r.left) / r.width) * (domain[1] - domain[0])
  }
  const clampSnap = (h: Handle, v: number) => Math.min(h.max, Math.max(h.min, snapToStep(v, h.step)))

  const onKey = (h: Handle) => (e: KeyboardEvent<SVGGElement>) => {
    const big = e.shiftKey ? 10 : 1
    let next: number | null = null
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = h.x - big * h.step
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = h.x + big * h.step
    else if (e.key === 'Home') next = h.min
    else if (e.key === 'End') next = h.max
    if (next === null) return
    e.preventDefault()
    h.onChange(clampSnap(h, next))
  }

  return (
    <div className="px-6">
      <svg ref={svgRef} role="img" aria-labelledby={titleId} data-testid="curve-figure" className="block w-full overflow-visible" height={H}>
        <title id={titleId}>{title}</title>
        <defs>
          <pattern id={`${uid}-hatch`} patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={6} className="stroke-graphite" strokeWidth={1.5} />
          </pattern>
          <pattern id={`${uid}-dots`} patternUnits="userSpaceOnUse" width={5} height={5}>
            <circle cx={2.5} cy={2.5} r={1.1} className="fill-graphite" />
          </pattern>
          {shades.map((s, i) => {
            const ci = curves.findIndex((c) => c.id === s.curve)
            if (ci < 0 || (curves[ci].kind ?? 'line') !== 'line') return null
            const poly = areaPolygon(curves[ci].xs, shownYs[ci], s.from, s.to)
            if (poly.length === 0) return null
            const d = poly
              .map(([px, py], k) => `${k === 0 ? 'M' : 'L'} ${f5((px - domain[0]) / (domain[1] - domain[0]))} ${f5(1 - (py - yMin) / (yTop - yMin))}`)
              .join(' ')
            return (
              <clipPath key={i} id={`${uid}-clip-${i}`} clipPathUnits="objectBoundingBox">
                <path d={`${d} Z`} />
              </clipPath>
            )
          })}
        </defs>

        {shades.map((s, i) => {
          const ci = curves.findIndex((c) => c.id === s.curve)
          if (ci < 0 || (curves[ci].kind ?? 'line') !== 'line') return null
          if (areaPolygon(curves[ci].xs, shownYs[ci], s.from, s.to).length === 0) return null
          return (
            <rect
              key={i}
              data-shade={s.fill}
              x="0"
              y={TOP}
              width="100%"
              height={height}
              clipPath={`url(#${uid}-clip-${i})`}
              fill={s.fill === 'bar' ? undefined : `url(#${uid}-${s.fill})`}
              className={s.fill === 'bar' ? 'fill-bar' : undefined}
              fillOpacity={s.fill === 'bar' ? 0.5 : undefined}
            />
          )
        })}

        {curves.map((c, ci) => {
          const ys = shownYs[ci]
          if ((c.kind ?? 'line') === 'stems') {
            const inShade = (v: number) => shades.some((s) => s.curve === c.id && v >= s.from - 1e-9 && v <= s.to + 1e-9)
            return (
              <g key={c.id} data-curve={c.id}>
                {c.xs.map((xv, i) => {
                  const heavy = inShade(xv)
                  return (
                    <g key={xv} data-stem={xv} data-shaded={heavy ? 'true' : 'false'}>
                      <line
                        x1={pct(x(xv))}
                        x2={pct(x(xv))}
                        y1={f3(y(0))}
                        y2={f3(yIn(ys[i]))}
                        className={heavy ? 'stroke-ink' : 'stroke-bar'}
                        strokeWidth={heavy ? 3 : 2}
                      />
                      <circle cx={pct(x(xv))} cy={f3(yIn(ys[i]))} r={heavy ? 3.5 : 2.5} className={heavy ? 'fill-ink' : 'fill-bar'} />
                    </g>
                  )
                })}
              </g>
            )
          }
          const d = c.xs.map((xv, i) => `${i === 0 ? 'M' : 'L'} ${f3(x(xv))} ${f3(height * (1 - (ys[i] - yMin) / (yTop - yMin)))}`).join(' ')
          return (
            <svg key={c.id} x="0" y={TOP} width="100%" height={height} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" overflow="hidden">
              <path
                data-curve={c.id}
                d={d}
                fill="none"
                className={c.style === 'dashed' ? 'stroke-graphite' : 'stroke-ink'}
                strokeWidth={c.style === 'dashed' ? 1.5 : 2}
                strokeDasharray={c.style === 'dashed' ? '6 4' : c.style === 'dotted' ? '0.5 4' : undefined}
                strokeLinecap={c.style === 'dotted' ? 'round' : undefined}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )
        })}

        {curves.map((c, ci) =>
          c.label && c.labelX !== undefined ? (
            <text
              key={`label-${c.id}`}
              x={pct(x(c.labelX))}
              y={f3(yIn(interpolateAt(c.xs, shownYs[ci], c.labelX)) - 8)}
              textAnchor="middle"
              className="fill-ink font-sans text-small"
            >
              {c.label}
            </text>
          ) : null,
        )}

        {markers.map((m, i) => (
          <g key={i} data-marker={m.label ?? i}>
            <line
              x1={pct(x(m.x))}
              x2={pct(x(m.x))}
              y1={TOP}
              y2={TOP + height}
              className="stroke-ink"
              strokeWidth={1}
              strokeDasharray={m.dashed ? '4 3' : undefined}
            />
            {m.label ? (
              <text x={pct(x(m.x))} y={TOP - 8} textAnchor="middle" className="fill-ink font-sans text-small">
                {m.label}
              </text>
            ) : null}
          </g>
        ))}

        <Axis scale={x} orientation="bottom" position={TOP + height + 4} ticks={xTicks} format={xFormat} label={xLabel} />
        {showYAxis ? <Axis orientation="left" position={0} scale={y} ticks={yTicks ?? niceTicks(yMin, yTop, 4)} format={yFormat} /> : null}

        {handles.map((h) => {
          const fmt = h.format ?? String
          return (
            <g
              key={h.id}
              role="slider"
              tabIndex={0}
              aria-label={h.label}
              aria-valuemin={h.min}
              aria-valuemax={h.max}
              aria-valuenow={h.x}
              aria-valuetext={fmt(h.x)}
              aria-orientation="horizontal"
              data-handle={h.id}
              className="cursor-ew-resize outline-none"
              style={{ touchAction: 'none' }}
              onFocus={() => setFocused(h.id)}
              onBlur={() => setFocused((f) => (f === h.id ? null : f))}
              onKeyDown={onKey(h)}
              onPointerDown={(e: PointerEvent<SVGGElement>) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                setDragging(h.id)
              }}
              onPointerMove={(e: PointerEvent<SVGGElement>) => {
                if (dragging === h.id) h.onChange(clampSnap(h, valueAt(e.clientX)))
              }}
              onPointerUp={() => setDragging(null)}
              onPointerCancel={() => setDragging(null)}
            >
              <svg x={pct(x(h.x))} y={0} width={1} height={H} overflow="visible">
                <rect x={-22} y={TOP} width={44} height={height} fill="transparent" />
                <line x1={0} x2={0} y1={TOP} y2={TOP + height} className="stroke-control" strokeWidth={2} />
                <circle cx={0} cy={TOP + 10} r={8} className="fill-control" />
                <text x={0} y={TOP - 8} textAnchor="middle" className="fill-control font-sans text-small font-semibold">
                  {h.tag}
                </text>
                {focused === h.id ? <circle cx={0} cy={TOP + 10} r={12} fill="none" className="stroke-control" strokeWidth={2} /> : null}
              </svg>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
