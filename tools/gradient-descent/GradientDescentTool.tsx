'use client'

import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { PlaybackBar } from '@/components/controls/PlaybackBar'
import { Segmented } from '@/components/controls/Segmented'
import { Slider } from '@/components/controls/Slider'
import { ContourPlot } from '@/components/figures/ContourPlot'
import { CurveFigure } from '@/components/figures/CurveFigure'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { usePlayback } from '@/lib/hooks/usePlayback'
import { SURFACES, type OptimiserId, type SurfaceId } from '@/lib/stats/optimise'
import {
  LOG_FLOOR,
  MAX_STEPS,
  NEAR,
  RATES,
  contourPicture,
  createInitialState,
  gdReducer,
  lossPicture,
  pathPictures,
  readouts,
  type OptimiserReadout,
} from './model'

const SURFACE_OPTIONS: { value: SurfaceId; label: string }[] = [
  { value: 'bowl', label: 'Bowl' },
  { value: 'rosenbrock', label: 'Valley' },
  { value: 'saddle', label: 'Saddle' },
]
const SURFACE_TEXT: Record<SurfaceId, string> = {
  bowl: 'the mean squared error of a line y = a + bx fitted to five points, as a function of the intercept a and the slope b',
  rosenbrock: 'Rosenbrock’s valley, (1 − x)² + 100(y − x²)², a curved valley with its minimum at (1, 1)',
  saddle: 'x²/2 + y⁴/4 − y²/2, a saddle at (0, 0) between two minima at (0, 1) and (0, −1)',
}
const AXES: Record<SurfaceId, [string, string]> = { bowl: ['intercept a', 'slope b'], rosenbrock: ['x', 'y'], saddle: ['x', 'y'] }
const NAMES: Record<OptimiserId, string> = { gd: 'Gradient descent', momentum: 'Momentum', adam: 'Adam' }
/** The same names inside a sentence. */
const IN_TEXT: Record<OptimiserId, string> = { gd: 'gradient descent', momentum: 'momentum', adam: 'Adam' }
/** Each optimiser has its own line style and marker shape (colour is never the only signal). */
const KEY: Record<OptimiserId, string> = { gd: 'solid line, dot', momentum: 'dashed line, square', adam: 'dotted line, triangle' }
const STYLE: Record<OptimiserId, 'solid' | 'dashed' | 'dotted'> = { gd: 'solid', momentum: 'dashed', adam: 'dotted' }
const PLOT_HEIGHT = 300
const LOSS_HEIGHT = 160

const fmt = (v: number) => v.toLocaleString('en-US')
const rateText = (r: number) => String(r)
/** A number for prose, with a true minus sign. */
const signed = (v: number) => (v < 0 ? `−${-v}` : String(v))
const SUPERSCRIPT: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
/** Loss axis ticks, whole powers of ten: 10⁻⁸, ..., 1, 10, 100. */
const powerTick = (v: number) => (v === 0 ? '1' : v === 1 ? '10' : v === 2 ? '100' : `10${[...String(v)].map((c) => SUPERSCRIPT[c]).join('')}`)
const lossText = (v: number) => (Math.abs(v) < 1000 ? v.toFixed(4) : fmt(Math.round(v)))
const distanceText = (d: number) => (d < 0.0001 ? 'under 0.0001' : d.toFixed(4))

function status(o: OptimiserReadout): string {
  if (o.divergedAt !== null) return `Diverged at step ${fmt(o.divergedAt)}`
  if (o.reachedAt !== null) return `Within ${NEAR} at step ${fmt(o.reachedAt)}`
  return `Not within ${NEAR} yet`
}

export function GradientDescentTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(gdReducer, undefined, () => createInitialState())
  const playback = usePlayback({ onAdvance: (k) => dispatch({ type: 'add', k }), speed: 50 })
  const { pause, playing } = playback
  const s = state.settings
  const sf = SURFACES[s.surface]
  const r = useMemo(() => readouts(state), [state])
  const contours = useMemo(() => contourPicture(s.surface), [s.surface])
  const paths = useMemo(() => pathPictures(state), [state])
  const loss = useMemo(() => lossPicture(state), [state])
  const rateIndex = (RATES as readonly number[]).indexOf(s.rate)

  // A finished race cannot go on: stop playing instead of running an empty loop.
  useEffect(() => {
    if (r.full && playing) pause()
  }, [r.full, playing, pause])

  const controls = (
    <>
      <Segmented<SurfaceId>
        label="Surface"
        options={SURFACE_OPTIONS}
        value={s.surface}
        onChange={(value) => {
          playback.pause()
          dispatch({ type: 'set', key: 'surface', value })
        }}
      />
      <Slider
        label="Learning rate"
        value={rateIndex}
        min={0}
        max={RATES.length - 1}
        format={(i) => rateText(RATES[i])}
        onChange={(i) => {
          playback.pause()
          dispatch({ type: 'set', key: 'rate', value: RATES[i] })
        }}
      />
      <PlaybackBar
        playing={playback.playing}
        onPlayPause={playback.toggle}
        steps={[1, 100]}
        unit={['step', 'steps']}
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

  /** Paths and markers over the contours, in ContourPlot's units: x 0 to 100, y 0 (top) to PLOT_HEIGHT. */
  const overlay = (sx: (x: number) => number, sy: (y: number) => number) => {
    const p = (x: number, y: number) => `${sx(x).toFixed(3)} ${sy(y).toFixed(3)}`
    const [mx, my] = sf.minimum
    const [x0, y0] = sf.start
    // About 10px across on a 300px-wide plot: 1 x-unit is 3px, 1 y-unit is 1px.
    const plus = `M ${(sx(mx) - 1.7).toFixed(3)} ${sy(my).toFixed(3)} h 3.4 M ${sx(mx).toFixed(3)} ${(sy(my) - 5).toFixed(3)} v 10`
    return (
      <g>
        <path data-mark="minimum" d={plus} fill="none" className="stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path data-mark="start" d={`M ${p(x0, y0)} h 0`} fill="none" className="stroke-graphite" strokeWidth={10} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={`M ${p(x0, y0)} h 0`} fill="none" className="stroke-surface" strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {paths.map((q) => {
          const d = q.xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${p(x, q.ys[i])}`).join(' ')
          const [cx, cy] = q.current
          const style = STYLE[q.id]
          return (
            <g key={q.id} data-path={q.id}>
              {q.xs.length > 1 ? (
                <path
                  d={d}
                  fill="none"
                  className={style === 'dashed' ? 'stroke-graphite' : 'stroke-ink'}
                  strokeWidth={style === 'dashed' ? 1.5 : 2}
                  strokeDasharray={style === 'dashed' ? '6 4' : style === 'dotted' ? '0.5 4' : undefined}
                  strokeLinecap={style === 'dotted' ? 'round' : undefined}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
              {q.id === 'gd' ? (
                <path data-mark="gd" d={`M ${p(cx, cy)} h 0`} fill="none" className="stroke-ink" strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              ) : q.id === 'momentum' ? (
                <path data-mark="momentum" d={`M ${p(cx, cy)} h 0`} fill="none" className="stroke-ink" strokeWidth={8} strokeLinecap="square" vectorEffect="non-scaling-stroke" />
              ) : (
                <path
                  data-mark="adam"
                  d={`M ${sx(cx).toFixed(3)} ${(sy(cy) - 5).toFixed(3)} L ${(sx(cx) - 1.8).toFixed(3)} ${(sy(cy) + 4).toFixed(3)} L ${(sx(cx) + 1.8).toFixed(3)} ${(sy(cy) + 4).toFixed(3)} Z`}
                  className="fill-ink"
                />
              )}
            </g>
          )
        })}
      </g>
    )
  }

  const evenTicks: number[] = []
  for (let v = LOG_FLOOR; v <= loss.logTop; v += 2) evenTicks.push(v)

  const figure = (
    <>
      <p data-testid="surface-label" className="px-6 pb-3 pt-2 text-small text-graphite">
        Loss surface: {SURFACE_TEXT[s.surface]}. All three optimisers start at the ring, ({signed(sf.start[0])}, {signed(sf.start[1])}); the plus marks the minimum.
      </p>
      <div className="max-w-[364px]">
        <ContourPlot
          title={`Contours of ${SURFACE_TEXT[s.surface]}, with the paths of gradient descent, momentum and Adam after ${fmt(r.n)} steps at learning rate ${rateText(s.rate)}.`}
          grid={contours.grid}
          levels={contours.levels}
          height={PLOT_HEIGHT}
          xLabel={AXES[s.surface][0]}
          yLabel={AXES[s.surface][1]}
          overlay={overlay}
        />
      </div>
      <p data-testid="key" className="px-6 pt-2 text-small text-graphite">
        Gradient descent: {KEY.gd}. Momentum: {KEY.momentum}. Adam: {KEY.adam}.
      </p>
      <p data-testid="loss-label" className="px-6 pt-4 text-small text-graphite">
        How far each loss is above the minimum, on a log scale, at each step
      </p>
      <CurveFigure
        title={`Loss above its minimum against the step, on a log scale, for gradient descent, momentum and Adam, up to step ${fmt(r.n)}.`}
        domain={[0, loss.stepMax]}
        yMin={LOG_FLOOR}
        yMax={loss.logTop}
        curves={loss.curves.map((c) => ({ id: c.id, xs: c.steps, ys: c.logGaps, style: STYLE[c.id] }))}
        height={LOSS_HEIGHT}
        xLabel="step"
        showYAxis
        yTicks={evenTicks}
        yFormat={powerTick}
        tween={false}
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        Contours at the minimum loss plus 0.01, 0.03, 0.1, 0.3, 1, 3 and so on. A loss within {powerTick(LOG_FLOOR)} of the minimum is drawn on the bottom edge; a line that leaves the top has diverged.
      </figcaption>
    </>
  )

  const live = r.optimisers.filter((o) => o.divergedAt === null)
  let verdict = `Step 0 of ${fmt(MAX_STEPS)}: all three optimisers are at the start. Press Play or add steps.`
  if (r.n > 0) {
    const parts = [`Step ${fmt(r.n)} of ${fmt(MAX_STEPS)}, learning rate ${rateText(s.rate)}.`]
    if (live.length > 0) {
      const best = live.reduce((a, b) => (b.distance < a.distance ? b : a))
      parts.push(`${NAMES[best.id]} is closest to the minimum, ${distanceText(best.distance)} away.`)
    }
    const reached = r.optimisers.filter((o) => o.reachedAt !== null).sort((a, b) => (a.reachedAt ?? 0) - (b.reachedAt ?? 0))
    if (reached.length > 0) parts.push(`First within ${NEAR}: ${IN_TEXT[reached[0].id]}, at step ${fmt(reached[0].reachedAt ?? 0)}.`)
    for (const o of r.optimisers) if (o.divergedAt !== null) parts.push(`${NAMES[o.id]} diverged at step ${fmt(o.divergedAt)}.`)
    if (live.length === 0) parts.push('Every optimiser diverged: try a smaller learning rate.')
    verdict = parts.join(' ')
  }
  const notes: string[] = []
  if (r.full) notes.push(`The race stops at ${fmt(MAX_STEPS)} steps. Reset or change a setting to run it again.`)

  const readoutsNode = (
    <>
      <div className="grid w-full grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-3">
        {r.optimisers.map((o) => (
          <section key={o.id} aria-label={NAMES[o.id]} data-optimiser={o.id}>
            <p className="text-small font-semibold text-ink">
              {NAMES[o.id]} <span className="font-normal text-graphite">({KEY[o.id]})</span>
            </p>
            <dl className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1">
              <div data-readout={`${o.id} loss`}>
                <dt className="text-small text-graphite">Loss</dt>
                <dd className="text-ui font-medium text-ink tabular-nums">{o.divergedAt === null ? lossText(o.loss) : '–'}</dd>
              </div>
              <div data-readout={`${o.id} distance`}>
                <dt className="text-small text-graphite">Distance to the minimum</dt>
                <dd className="text-ui font-medium text-ink tabular-nums">{o.divergedAt === null ? distanceText(o.distance) : '–'}</dd>
              </div>
              <div data-readout={`${o.id} status`} className="col-span-2">
                <dt className="sr-only">Status</dt>
                <dd className="text-small text-ink">{status(o)}</dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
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

  return <ToolLayout title={title} promise={summary} controls={controls} figure={figure} readouts={readoutsNode} prose={explainer} />
}
