'use client'

import { useMemo, useReducer, type ReactNode } from 'react'
import { Segmented } from '@/components/controls/Segmented'
import { Select } from '@/components/controls/Select'
import { Slider } from '@/components/controls/Slider'
import { CurveFigure, type Curve, type Handle, type Marker } from '@/components/figures/CurveFigure'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { stepDecimals } from '@/lib/figures/curve'
import { normalDist } from '@/lib/stats/distributions'
import {
  FAMILIES,
  FAMILY_IDS,
  createInitialState,
  curvePicture,
  explorerReducer,
  formatX,
  momentText,
  readouts,
  type FamilyId,
  type RegionKind,
} from './model'

const FAMILY_OPTIONS = FAMILY_IDS.map((id) => ({ value: id, label: FAMILIES[id].label }))
const REGION_OPTIONS: { value: RegionKind; label: string }[] = [
  { value: 'below', label: 'X ≤ b' },
  { value: 'between', label: 'a ≤ X ≤ b' },
  { value: 'above', label: 'X ≥ a' },
]
const LEVELS = [0.9, 0.95, 0.99] as const
const SECONDARY =
  'inline-flex min-h-11 items-center rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'
const STANDARD_NORMAL = normalDist(0, 1)

const p4 = (v: number) => v.toFixed(4)
const pct2 = (v: number) => `${(v * 100).toFixed(2)}%`

function momentNote(family: FamilyId, params: readonly number[]): string | null {
  if (family === 'cauchy')
    return 'The Cauchy distribution has no mean and no variance: its tails are so heavy that the average of its values never settles down, however many you take.'
  if (family === 't' && params[0] <= 2)
    return `With ν = ${params[0]} the variance is infinite${params[0] <= 1 ? ' and the mean is undefined' : ''}. Student t has a mean only when ν > 1 and a finite variance only when ν > 2.`
  if (family === 'f' && params[1] <= 4)
    return `With d₂ = ${params[1]} the variance is ${params[1] <= 2 ? 'undefined and the mean is infinite' : 'infinite'}. The F distribution has a finite mean only when d₂ > 2 and a finite variance only when d₂ > 4.`
  return null
}

export function ExplorerTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(explorerReducer, undefined, () => createInitialState())
  const spec = FAMILIES[state.family]
  const params = state.params[state.family]
  const pic = useMemo(() => curvePicture(state), [state])
  const r = useMemo(() => readouts(state), [state])
  const fx = (x: number) => formatX(state.family, x)
  const usesA = state.region !== 'below'
  const usesB = state.region !== 'above'

  const paramText = spec.params.map((p, i) => `${p.label} = ${params[i].toFixed(stepDecimals(p.step))}`).join(', ')
  const domain: readonly [number, number] = spec.discrete ? [spec.domain[0] - 0.5, spec.domain[1] + 0.5] : spec.domain

  const curves: Curve[] = [{ id: 'dist', xs: pic.xs, ys: pic.ys, kind: pic.kind }]
  if (state.family === 't') {
    curves.unshift({ id: 'normal', xs: pic.xs, ys: pic.xs.map((x) => STANDARD_NORMAL.pdf(x)), style: 'dashed', label: 'Standard normal', labelX: 2.6 })
  }
  const markers: Marker[] = Number.isFinite(r.mean) && r.mean >= spec.domain[0] && r.mean <= spec.domain[1] ? [{ x: r.mean, label: 'Mean', dashed: true }] : []
  const handle = (which: 'a' | 'b'): Handle => ({
    id: which,
    x: state[which],
    label: which === 'a' ? 'Left end a' : 'Right end b',
    tag: which,
    min: spec.domain[0],
    max: spec.domain[1],
    step: spec.xStep,
    format: fx,
    onChange: (value) => dispatch({ type: 'endpoint', which, value }),
  })
  const handles: Handle[] = [...(usesA ? [handle('a')] : []), ...(usesB ? [handle('b')] : [])]

  const controls = (
    <>
      <Select<FamilyId> label="Distribution" options={FAMILY_OPTIONS} value={state.family} onChange={(family) => dispatch({ type: 'family', family })} />
      {spec.params.map((p, i) => (
        <Slider
          key={`${state.family}-${i}`}
          label={p.label}
          value={params[i]}
          min={p.min}
          max={p.max}
          step={p.step}
          format={(v) => v.toFixed(stepDecimals(p.step))}
          onChange={(value) => dispatch({ type: 'param', index: i, value })}
        />
      ))}
      <Segmented<RegionKind> label="Shade" options={REGION_OPTIONS} value={state.region} onChange={(region) => dispatch({ type: 'region', region })} />
      <div role="group" aria-label="Shade the central part" className="flex flex-wrap gap-2">
        {LEVELS.map((level) => (
          <button key={level} type="button" className={SECONDARY} onClick={() => dispatch({ type: 'central', level })}>
            Central {level * 100}%
          </button>
        ))}
      </div>
    </>
  )

  const figureNotes: string[] = []
  if (pic.clipped) figureNotes.push('The curve runs off the top of the figure near the edge of its range, where the density is very large or infinite.')
  if (r.outside >= 0.0005) figureNotes.push(`${(r.outside * 100).toFixed(1)}% of the probability lies beyond the ends of the axis.`)
  if (spec.discrete) figureNotes.push('Each bar is the probability of one whole number. The ends a and b are included.')

  const figure = (
    <>
      <p data-testid="distribution-label" className="px-6 pt-2 text-small text-graphite">
        {spec.label}: {paramText}
      </p>
      <CurveFigure
        title={`${spec.label} distribution with ${paramText}. Shaded: ${r.event} = ${p4(r.probability)}.`}
        domain={domain}
        yMax={pic.yMax}
        curves={curves}
        shades={[{ curve: 'dist', from: pic.shade.from, to: pic.shade.to, fill: 'bar' }]}
        markers={markers}
        handles={handles}
        height={260}
        xLabel="x"
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        {['Drag the blue lines, or focus one and use the arrow keys (Shift for bigger steps).', ...figureNotes].join(' ')}
      </figcaption>
    </>
  )

  const items: [string, string][] = [
    [r.event, p4(r.probability)],
    ...(usesA ? ([[`P(X ≤ ${fx(state.a)})`, p4(r.cdfA)]] as [string, string][]) : []),
    ...(usesB ? ([[`P(X ≤ ${fx(state.b)})`, p4(r.cdfB)]] as [string, string][]) : []),
    ['Median', spec.discrete ? String(r.median) : r.median.toFixed(3)],
    ['Middle 95%', spec.discrete ? `${r.q025} to ${r.q975}` : `${r.q025.toFixed(3)} to ${r.q975.toFixed(3)}`],
    ['Mean', momentText(r.mean)],
    ['Variance', momentText(r.variance)],
    ['Standard deviation', momentText(r.sd)],
  ]
  const notes = [state.notice, momentNote(state.family, params)].filter((t): t is string => t !== null)

  const readoutsNode = (
    <>
      <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} data-readout={label}>
            <dt className="text-small text-graphite">{label}</dt>
            <dd className="text-ui font-medium text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p role="status" aria-live="polite" aria-atomic="true" data-testid="verdict" className="w-full max-w-[62ch] text-ui">
        {r.event} = {p4(r.probability)}: the shaded {spec.discrete ? 'bars hold' : 'area is'} {pct2(r.probability)} of the total probability.
      </p>
      {notes.length > 0 ? (
        <div data-testid="notes" className="flex w-full max-w-[62ch] flex-col gap-2">
          {notes.map((t) => (
            <p key={t} className="text-small text-graphite">
              {t}
            </p>
          ))}
        </div>
      ) : null}
    </>
  )

  return <ToolLayout title={title} promise={summary} controls={controls} figure={figure} readouts={readoutsNode} prose={explainer} />
}
