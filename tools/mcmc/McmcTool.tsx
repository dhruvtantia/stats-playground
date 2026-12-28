'use client'

import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { ShuffleIcon } from '@phosphor-icons/react'
import { NumberField } from '@/components/controls/NumberField'
import { PlaybackBar } from '@/components/controls/PlaybackBar'
import { Segmented } from '@/components/controls/Segmented'
import { Slider } from '@/components/controls/Slider'
import { ContourPlot } from '@/components/figures/ContourPlot'
import { CurveFigure } from '@/components/figures/CurveFigure'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { usePlayback } from '@/lib/hooks/usePlayback'
import { START, TARGETS_2D, type Target2DId } from '@/lib/stats/mcmc'
import {
  MAX_STEPS,
  SEED_MAX,
  TRAIL,
  WIDTH_MAX,
  WIDTH_MIN,
  WIDTH_STEP,
  chainPicture,
  contourPicture,
  createInitialState,
  mcmcReducer,
  readouts,
  tracePicture,
  type SetAction,
} from './model'

const TARGET_OPTIONS: { value: Target2DId; label: string }[] = [
  { value: 'correlated', label: 'Correlated' },
  { value: 'banana', label: 'Banana' },
  { value: 'two-peaks', label: 'Two peaks' },
]
const TARGET_TEXT: Record<Target2DId, string> = {
  correlated: 'a normal distribution with correlation 0.9',
  banana: 'a banana: x normal, y normal around x² − 1',
  'two-peaks': 'two round peaks centred at (−2, −2) and (2, 2)',
}
const PLOT_HEIGHT = 300
const TRACE_HEIGHT = 110
const SECONDARY =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

const fmt = (v: number) => v.toLocaleString('en-US')
const f2 = (v: number) => v.toFixed(2)
const f3 = (v: number) => v.toFixed(3)
const pct = (p: number) => `${(p * 100).toFixed(1)}%`
/** A whole number with a true minus sign, for prose. */
const signed = (v: number) => (v < 0 ? `−${-v}` : String(v))

export function McmcTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(mcmcReducer, undefined, () => createInitialState())
  const playback = usePlayback({ onAdvance: (k) => dispatch({ type: 'add', k }), speed: 50 })
  const { pause, playing } = playback
  const s = state.settings
  const t = TARGETS_2D[s.target]
  const r = useMemo(() => readouts(state), [state])
  const contours = useMemo(() => contourPicture(s.target), [s.target])
  const chain = useMemo(() => chainPicture(state), [state])
  const trace = useMemo(() => tracePicture(state), [state])

  // A full run cannot grow: stop playing instead of running an empty loop.
  useEffect(() => {
    if (r.full && playing) pause()
  }, [r.full, playing, pause])

  const set = (action: SetAction) => {
    playback.pause()
    dispatch(action)
  }

  const controls = (
    <>
      <Segmented<Target2DId> label="Target" options={TARGET_OPTIONS} value={s.target} onChange={(value) => set({ type: 'set', key: 'target', value })} />
      <Slider label="Proposal width" value={s.width} min={WIDTH_MIN} max={WIDTH_MAX} step={WIDTH_STEP} format={f2} onChange={(value) => set({ type: 'set', key: 'width', value })} />
      <PlaybackBar
        playing={playback.playing}
        onPlayPause={playback.toggle}
        onStep={(k) => {
          playback.pause()
          dispatch({ type: 'add', k })
        }}
        onReset={() => {
          playback.reset()
          dispatch({ type: 'reset' })
        }}
      />
    </>
  )

  const assumptions = (
    <div className="flex items-end gap-2">
      <NumberField label="Seed" value={s.seed} min={0} max={SEED_MAX} onChange={(value) => set({ type: 'set', key: 'seed', value })} />
      <button
        type="button"
        className={SECONDARY}
        onClick={() => {
          playback.pause()
          dispatch({ type: 'reseed', seed: crypto.getRandomValues(new Uint32Array(1))[0] })
        }}
      >
        <ShuffleIcon weight="bold" aria-hidden="true" className="size-4" />
        New seed
      </button>
    </div>
  )

  /** Marks over the contours, in ContourPlot's units: x 0 to 100, y 0 (top) to PLOT_HEIGHT. */
  const overlay = (sx: (x: number) => number, sy: (y: number) => number) => {
    const p = (x: number, y: number) => `${sx(x).toFixed(3)} ${sy(y).toFixed(3)}`
    const dots = chain.dotXs.map((x, i) => `M ${p(x, chain.dotYs[i])} h 0`).join(' ')
    const trail = chain.trailXs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${p(x, chain.trailYs[i])}`).join(' ')
    const [cx, cy] = chain.current
    const rejected = chain.proposal && !chain.proposal.accepted ? chain.proposal : null
    // A cross about 8px wide: 2.5 x-units is 7.5px on a 300px plot.
    const cross = rejected
      ? `M ${(sx(rejected.x) - 1.25).toFixed(3)} ${(sy(rejected.y) - 4).toFixed(3)} l 2.5 8 M ${(sx(rejected.x) - 1.25).toFixed(3)} ${(sy(rejected.y) + 4).toFixed(3)} l 2.5 -8`
      : ''
    return (
      <g>
        <path data-mark="samples" d={dots} fill="none" className="stroke-ink" strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path data-mark="trail" d={trail} fill="none" className="stroke-ink" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {rejected ? (
          <>
            <path data-mark="rejected-move" d={`M ${p(cx, cy)} L ${p(rejected.x, rejected.y)}`} fill="none" className="stroke-graphite" strokeWidth={1.5} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            <path data-mark="rejected" d={cross} fill="none" className="stroke-graphite" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </>
        ) : null}
        <path data-mark="current" d={`M ${p(cx, cy)} h 0`} fill="none" className="stroke-ink" strokeWidth={11} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={`M ${p(cx, cy)} h 0`} fill="none" className="stroke-surface" strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
    )
  }

  const traceCurves = (id: 'x' | 'y') => [
    { id, xs: trace.steps, ys: id === 'x' ? trace.xs : trace.ys },
    { id: `mean-${id}`, xs: trace.steps, ys: id === 'x' ? trace.meanXs : trace.meanYs, style: 'dashed' as const },
  ]

  const figure = (
    <>
      <p data-testid="chain-label" className="px-6 pb-3 pt-2 text-small text-graphite">
        Target: {TARGET_TEXT[s.target]}. The chain starts at ({signed(START[0])}, {signed(START[1])}); {r.n === 0 ? 'no steps yet' : `${fmt(r.n)} steps, the last ${Math.min(TRAIL, r.n)} joined by a line`}.
      </p>
      <div className="max-w-[364px]">
        <ContourPlot
          title={`Contours of the target, ${TARGET_TEXT[s.target]}, with the ${fmt(r.n + 1)} points the chain has visited.`}
          grid={contours.grid}
          levels={contours.levels}
          height={PLOT_HEIGHT}
          xLabel="x"
          yLabel="y"
          overlay={overlay}
        />
      </div>
      {(['x', 'y'] as const).map((id) => (
        <div key={id}>
          <p data-testid={`trace-${id}-label`} className="px-6 pt-4 text-small text-graphite">
            Trace of {id}: its value at each step; dashed, its running mean
          </p>
          <CurveFigure
            title={`Trace of ${id} over ${fmt(r.n)} steps, with its running mean ${f3(id === 'x' ? r.meanX : r.meanY)}; the target's mean is ${id === 'x' ? r.targetMeanX : r.targetMeanY}.`}
            domain={[0, trace.stepMax]}
            yMin={(id === 'x' ? t.xDomain : t.yDomain)[0]}
            yMax={(id === 'x' ? t.xDomain : t.yDomain)[1]}
            curves={traceCurves(id)}
            height={TRACE_HEIGHT}
            xLabel="step"
            showYAxis
            tween={false}
          />
        </div>
      ))}
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        The contours enclose about 39%, 86% and 99% of a normal target. A ring marks the chain&apos;s current point; after a rejected step a cross marks the proposal it turned down.
      </figcaption>
    </>
  )

  const items: [string, string][] = [
    ['Steps', fmt(r.n)],
    ['Accepted', fmt(r.accepted)],
    ['Acceptance rate', r.acceptanceRate === null ? '–' : pct(r.acceptanceRate)],
    ['Mean of x', f3(r.meanX)],
    ['Mean of y', f3(r.meanY)],
    ["Target's mean", `(${r.targetMeanX}, ${r.targetMeanY})`],
  ]
  if (r.upperShare !== null) items.push(['Share at the upper peak', pct(r.upperShare)])

  let verdict = 'No steps yet. Press Play or add samples: each sample is one step of the chain.'
  if (r.acceptanceRate !== null) {
    verdict = `${fmt(r.n)} steps, ${pct(r.acceptanceRate)} of proposals accepted. The running mean is (${f2(r.meanX)}, ${f2(r.meanY)}); the target's mean is (${r.targetMeanX}, ${r.targetMeanY}).`
    if (r.acceptanceRate > 0.8) verdict += ' Most proposals are accepted because the steps are small, so the chain creeps.'
    else if (r.acceptanceRate < 0.1) verdict += ' Most proposals are rejected, so the chain stands still for long spells.'
  }
  const notes: string[] = []
  if (state.notice) notes.push(state.notice)
  if (r.full) notes.push(`This chain has taken the most steps it can, ${fmt(MAX_STEPS)}. Reset or change a setting to start a new one.`)
  if (r.upperShare !== null && r.n > 0) notes.push(`Each peak holds half of the target, so in a long run about 50% of the points should be at the upper peak (x + y > 0).`)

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
      <p role="status" aria-live={playing ? 'off' : 'polite'} aria-atomic="true" data-testid="verdict" className="w-full max-w-[62ch] text-ui">
        {verdict}
      </p>
      {notes.length > 0 ? (
        <div data-testid="notes" className="flex w-full max-w-[62ch] flex-col gap-2">
          {notes.map((n) => (
            <p key={n} className="text-small text-graphite">
              {n}
            </p>
          ))}
        </div>
      ) : null}
    </>
  )

  return <ToolLayout title={title} promise={summary} controls={controls} assumptions={assumptions} figure={figure} readouts={readoutsNode} prose={explainer} />
}
