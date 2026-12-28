'use client'

import { useMemo, useReducer, type ReactNode } from 'react'
import { NumberField } from '@/components/controls/NumberField'
import { Segmented } from '@/components/controls/Segmented'
import { Slider } from '@/components/controls/Slider'
import { CurveFigure, type Marker, type Shade } from '@/components/figures/CurveFigure'
import { ToolLayout } from '@/components/layout/ToolLayout'
import type { Alternative, TTestDesign } from '@/lib/stats/power'
import {
  ALPHAS,
  D_MAX,
  D_MIN,
  D_STEP,
  N_MAX,
  N_MIN,
  N_SEARCH_MAX,
  TARGETS,
  createInitialState,
  powerCurve,
  powerReadouts,
  powerReducer,
  statisticPicture,
  type AlphaLevel,
  type SetAction,
  type TargetPower,
} from './model'

const DESIGN_OPTIONS: { value: TTestDesign; label: string }[] = [
  { value: 'one-sample', label: 'One sample' },
  { value: 'two-sample', label: 'Two samples' },
]
const ALTERNATIVE_OPTIONS: { value: Alternative; label: string }[] = [
  { value: 'two-sided', label: 'Two-sided' },
  { value: 'greater', label: 'One-sided' },
]
const ALPHA_OPTIONS = ALPHAS.map((a) => ({ value: a, label: a.toFixed(2) }))
const TARGET_OPTIONS = TARGETS.map((t) => ({ value: t, label: `${t * 100}%` }))
const SECONDARY =
  'inline-flex min-h-11 items-center rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

const fmt = (v: number) => v.toLocaleString('en-US')
const pct = (p: number) => `${(p * 100).toFixed(1)}%`

/** A small pattern sample for the key under the figure. */
function Swatch({ fill }: { fill: 'hatch' | 'dots' | 'bar' }) {
  return (
    <svg width={18} height={12} aria-hidden="true" className="shrink-0">
      <defs>
        <pattern id={`key-${fill}`} patternUnits="userSpaceOnUse" width={fill === 'dots' ? 5 : 6} height={fill === 'dots' ? 5 : 6} patternTransform={fill === 'hatch' ? 'rotate(45)' : undefined}>
          {fill === 'hatch' ? <line x1={0} y1={0} x2={0} y2={6} className="stroke-graphite" strokeWidth={1.5} /> : <circle cx={2.5} cy={2.5} r={1.1} className="fill-graphite" />}
        </pattern>
      </defs>
      <rect x={0.5} y={0.5} width={17} height={11} className={fill === 'bar' ? 'fill-bar stroke-ink' : 'stroke-ink'} fill={fill === 'bar' ? undefined : `url(#key-${fill})`} fillOpacity={fill === 'bar' ? 0.5 : undefined} strokeWidth={1} />
    </svg>
  )
}

export function PowerTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(powerReducer, undefined, () => createInitialState())
  const s = state.settings
  const r = useMemo(() => powerReadouts(s), [s])
  const stat = useMemo(() => statisticPicture(s), [s])
  const curve = useMemo(() => powerCurve(s), [s])
  const set = (action: SetAction) => dispatch(action)
  const twoSample = s.design === 'two-sample'
  const unit = twoSample ? 'per group' : 'in the sample'
  const nLabel = twoSample ? 'Sample size per group n' : 'Sample size n'
  const dText = s.d.toFixed(2)
  const targetText = `${Math.round(s.target * 100)}%`

  const controls = (
    <>
      <Slider label="Effect size d" value={s.d} min={D_MIN} max={D_MAX} step={D_STEP} format={(v) => v.toFixed(2)} onChange={(value) => set({ type: 'set', key: 'd', value })} />
      <NumberField label={nLabel} value={s.n} min={N_MIN} max={N_MAX} onChange={(value) => set({ type: 'set', key: 'n', value })} description={`Whole number from ${N_MIN} to ${N_MAX}.`} />
      <button type="button" className={SECONDARY} onClick={() => dispatch({ type: 'useNeeded' })}>
        Use the n needed for {targetText} power
      </button>
    </>
  )

  const assumptions = (
    <>
      <Segmented<TTestDesign> label="Design" options={DESIGN_OPTIONS} value={s.design} onChange={(value) => set({ type: 'set', key: 'design', value })} />
      <Segmented<Alternative> label="Test" options={ALTERNATIVE_OPTIONS} value={s.alternative} onChange={(value) => set({ type: 'set', key: 'alternative', value })} />
      <Segmented<AlphaLevel> label="Significance level α" options={ALPHA_OPTIONS} value={s.alpha} onChange={(value) => set({ type: 'set', key: 'alpha', value })} />
      <Segmented<TargetPower> label="Target power" options={TARGET_OPTIONS} value={s.target} onChange={(value) => set({ type: 'set', key: 'target', value })} />
    </>
  )

  const shades: Shade[] = [
    ...stat.power.map((g) => ({ curve: 'alt', from: g.from, to: g.to, fill: 'bar' as const })),
    ...stat.beta.map((g) => ({ curve: 'alt', from: g.from, to: g.to, fill: 'dots' as const })),
    ...stat.alpha.map((g) => ({ curve: 'null', from: g.from, to: g.to, fill: 'hatch' as const })),
  ]
  const critMarkers: Marker[] = [{ x: stat.crit, label: `t* = ${stat.crit.toFixed(2)}` }]
  if (s.alternative === 'two-sided') critMarkers.unshift({ x: -stat.crit, label: `−${stat.crit.toFixed(2)}` })

  const target = s.target
  const nMarkers: Marker[] = [{ x: curve.current.n, label: `n = ${curve.current.n}` }]
  if (curve.needed && !curve.neededOffAxis && curve.needed.n !== curve.current.n) nMarkers.push({ x: curve.needed.n, label: `${curve.needed.n}`, dashed: true })

  const figure = (
    <>
      <p data-testid="statistic-label" className="px-6 pt-2 text-small text-graphite">
        The t statistic of one experiment: its distribution when there is no effect (dashed) and when the true effect is d = {dText} (solid)
      </p>
      <CurveFigure
        title={`Distributions of the t statistic with no effect and with effect d = ${dText}, critical value ${stat.crit.toFixed(2)}. Power ${r.power.toFixed(3)}, beta ${r.beta.toFixed(3)}, alpha ${s.alpha}.`}
        domain={stat.domain}
        yMax={stat.yMax}
        curves={[
          { id: 'null', xs: stat.xs, ys: stat.nullYs, style: 'dashed', label: 'No effect', labelX: -2.4 },
          { id: 'alt', xs: stat.xs, ys: stat.altYs, label: `d = ${dText}`, labelX: Math.min(r.ncp + 1.6, stat.domain[1] - 1) },
        ]}
        shades={shades}
        markers={critMarkers}
        height={220}
        xLabel="t statistic"
      />
      <ul data-testid="figure-key" className="flex flex-wrap gap-x-6 gap-y-2 px-6 pt-2 text-small text-graphite">
        <li className="flex items-center gap-2">
          <Swatch fill="hatch" />
          Hatched: α, rejecting when there is no effect
        </li>
        <li className="flex items-center gap-2">
          <Swatch fill="dots" />
          Dotted: β, missing the effect
        </li>
        <li className="flex items-center gap-2">
          <Swatch fill="bar" />
          Grey: power, detecting the effect
        </li>
      </ul>
      <p data-testid="curve-label" className="px-6 pt-6 text-small text-graphite">
        Power against sample size {unit}, for d = {dText} and α = {s.alpha}
      </p>
      <CurveFigure
        title={`Power against sample size, from ${curve.ns[0]} to ${fmt(curve.nAxisMax)}. At n = ${s.n} the power is ${r.power.toFixed(3)}.`}
        domain={[curve.ns[0], curve.nAxisMax]}
        yMax={1}
        curves={[
          { id: 'power', xs: curve.ns, ys: curve.powers },
          { id: 'target', xs: [curve.ns[0], curve.nAxisMax], ys: [target, target], style: 'dashed', label: `${targetText} target`, labelX: curve.nAxisMax * 0.85 },
        ]}
        markers={nMarkers}
        height={180}
        xLabel={twoSample ? 'n per group' : 'n'}
        showYAxis
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        {curve.neededOffAxis && curve.needed
          ? `${fmt(curve.needed.n)} ${unit} are needed for ${targetText} power, beyond the end of this axis.`
          : curve.needed === null
            ? `No sample size up to ${fmt(N_SEARCH_MAX)} reaches ${targetText} power at this effect.`
            : `The dashed line marks the smallest n that reaches ${targetText} power.`}
      </figcaption>
    </>
  )

  const items: [string, string][] = [
    ['Power', r.power.toFixed(3)],
    ['β = 1 − power', r.beta.toFixed(3)],
    ['α', s.alpha.toFixed(2)],
    ['Critical value t*', r.crit.toFixed(3)],
    ['Degrees of freedom', fmt(r.df)],
    ['Noncentrality δ', r.ncp.toFixed(3)],
    [`n for ${targetText} power`, r.needed === null ? `over ${fmt(N_SEARCH_MAX)}` : fmt(r.needed)],
  ]
  const verdict =
    s.d === 0
      ? `With no true effect the test still rejects in ${pct(s.alpha)} of experiments: that is α, the false alarm rate.`
      : `With ${fmt(s.n)} ${unit} and a true effect of d = ${dText}, this test rejects in ${pct(r.power)} of experiments and misses the effect in ${pct(r.beta)}.`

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
        {verdict}
      </p>
      {state.notice ? (
        <p data-testid="notice" className="w-full max-w-[62ch] text-small text-graphite">
          {state.notice}
        </p>
      ) : null}
    </>
  )

  return <ToolLayout title={title} promise={summary} controls={controls} assumptions={assumptions} figure={figure} readouts={readoutsNode} prose={explainer} />
}
