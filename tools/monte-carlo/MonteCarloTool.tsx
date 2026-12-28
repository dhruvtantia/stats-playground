'use client'

import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { ShuffleIcon } from '@phosphor-icons/react'
import { NumberField } from '@/components/controls/NumberField'
import { PlaybackBar } from '@/components/controls/PlaybackBar'
import { Segmented } from '@/components/controls/Segmented'
import { CanvasPoints, type PointStyle } from '@/components/figures/CanvasPoints'
import { CurveFigure } from '@/components/figures/CurveFigure'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { usePlayback } from '@/lib/hooks/usePlayback'
import {
  BOARD_MAX,
  LOG_N_DOMAIN,
  MAX_DARTS,
  SEED_MAX,
  TARGETS,
  boardPicture,
  createInitialState,
  errorPicture,
  mcReducer,
  readouts,
  runningPicture,
  type SetAction,
  type TargetId,
} from './model'

const TARGET_OPTIONS: { value: TargetId; label: string }[] = [
  { value: 'pi', label: 'Circle' },
  { value: 'parabola', label: 'x²' },
  { value: 'sine', label: 'sin πx' },
  { value: 'bell', label: 'Bell' },
]
/** What is being estimated, as a noun phrase, and the box the darts land in. */
const QUANTITY: Record<TargetId, { text: string; box: string }> = {
  pi: { text: 'π', box: 'the unit square, where the quarter circle x² + y² ≤ 1 holds π/4 of the area, so π = 4 × the share of darts under the curve' },
  parabola: { text: 'the area under x² from 0 to 1', box: 'the unit square; the area under y = x² is the share of darts under the curve' },
  sine: { text: 'the area under sin πx from 0 to 1', box: 'the unit square; the area under y = sin πx is the share of darts under the curve' },
  bell: { text: 'the area under the standard normal curve from −3 to 3', box: 'a box 6 wide and 0.4 tall, area 2.4; the area under the curve is 2.4 × the share of darts under it' },
}
/** Hits and misses differ by shape as well as tone (CLAUDE.md: colour is never the only signal). Index = hit flag. */
const STYLES: readonly PointStyle[] = [
  { tone: 'graphite', shape: 'ring', size: 1.75 },
  { tone: 'ink', shape: 'dot', size: 1.5 },
]
const LOG_TICKS = [0, 1, 2, 3, 4, 5]
const BOARD_HEIGHT = 260
const SECONDARY =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

const fmt = (v: number) => v.toLocaleString('en-US')
const f4 = (v: number | null) => (v === null ? '–' : v.toFixed(4))
const SUPERSCRIPT: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
/** Error axis ticks, whole powers of ten: 10⁻⁴, 10⁻³, 10⁻², 10⁻¹, 1, 10. */
const powerTick = (v: number) => (v === 0 ? '1' : v === 1 ? '10' : `10${[...String(v)].map((c) => SUPERSCRIPT[c]).join('')}`)
/** Dart counts on the log axis: 1, 10, 100, 1k, 10k, 100k (short enough for a phone). */
const dartTick = (v: number) => (v < 3 ? String(10 ** v) : `${10 ** (v - 3)}k`)

export function MonteCarloTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(mcReducer, undefined, () => createInitialState())
  const playback = usePlayback({ onAdvance: (k) => dispatch({ type: 'play', steps: k }), speed: 20 })
  const { pause, playing } = playback
  const s = state.settings
  const t = TARGETS[s.target]
  const q = QUANTITY[s.target]
  const r = useMemo(() => readouts(state), [state])
  const board = useMemo(() => boardPicture(state), [state])
  const running = useMemo(() => runningPicture(state), [state])
  const errors = useMemo(() => errorPicture(state), [state])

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
      <Segmented<TargetId> label="Curve" options={TARGET_OPTIONS} value={s.target} onChange={(value) => set({ type: 'set', key: 'target', value })} />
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

  const [a, b] = board.xDomain
  const h = t.height
  const curvePath = board.curveXs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${(((x - a) / (b - a)) * 100).toFixed(3)} ${(BOARD_HEIGHT * (1 - board.curveYs[i] / h)).toFixed(3)}`).join(' ')
  const misses = r.n - r.hits
  const shownNote = r.n > BOARD_MAX ? ` The board shows the first ${fmt(BOARD_MAX)}; the estimate uses all of them.` : ''

  const figure = (
    <>
      <p data-testid="board-label" className="px-6 pb-3 pt-2 text-small text-graphite">
        {r.n === 0
          ? `Darts land at random points of ${q.box}.`
          : `${fmt(r.n)} darts: ${fmt(r.hits)} on or under the curve (dots), ${fmt(misses)} above it (rings).${shownNote}`}
      </p>
      <div className="max-w-[324px]">
        <CanvasPoints
          title={`Dart board: ${fmt(board.count)} darts in the box, ${fmt(r.hits)} of ${fmt(r.n)} under the curve.`}
          xDomain={board.xDomain}
          yDomain={board.yDomain}
          height={BOARD_HEIGHT}
          xs={state.xs}
          ys={state.ys}
          groups={state.hit}
          count={board.count}
          styles={STYLES}
          xLabel="x"
          yLabel="y"
          overlay={() => (
            <svg x="0" y="0" width="100%" height={BOARD_HEIGHT} viewBox={`0 0 100 ${BOARD_HEIGHT}`} preserveAspectRatio="none" overflow="hidden">
              <path data-curve="board" d={curvePath} fill="none" className="stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        />
      </div>
      <p data-testid="running-label" className="px-6 pt-4 text-small text-graphite">
        The estimate of {q.text} after each number of darts, with the band that holds the estimate in 95% of runs
      </p>
      <CurveFigure
        title={`Running estimate against the number of darts on a log scale, with the true value ${t.truth.toFixed(4)} and the 95% band, which narrows as 1 over the square root of n.`}
        domain={LOG_N_DOMAIN}
        yMin={running.yDomain[0]}
        yMax={running.yDomain[1]}
        curves={[
          { id: 'upper', xs: running.bandLogNs, ys: running.upper, style: 'dashed', label: '95% band', labelX: 1.4 },
          { id: 'lower', xs: running.bandLogNs, ys: running.lower, style: 'dashed' },
          { id: 'truth', xs: [LOG_N_DOMAIN[0], LOG_N_DOMAIN[1]], ys: [t.truth, t.truth], style: 'dashed', label: `true value ${t.truth.toFixed(4)}`, labelX: 4.2 },
          { id: 'estimate', xs: running.logNs, ys: running.estimates },
        ]}
        height={180}
        xTicks={LOG_TICKS}
        xFormat={dartTick}
        xLabel="darts (log scale)"
        showYAxis
        tween={false}
      />
      <p data-testid="error-label" className="px-6 pt-4 text-small text-graphite">
        The size of the error against the standard error, both on log scales: the standard error falls one decade for every two decades of darts, as 1/√n
      </p>
      <CurveFigure
        title={`Size of the error of the estimate against the number of darts, both on log scales, with the standard error line of slope minus one half.`}
        domain={LOG_N_DOMAIN}
        yMin={errors.yDomain[0]}
        yMax={errors.yDomain[1]}
        curves={[
          { id: 'se', xs: errors.seLogNs, ys: errors.seLogs, style: 'dashed', label: 'standard error', labelX: 4 },
          { id: 'error', xs: errors.logNs, ys: errors.logErrors },
        ]}
        height={180}
        xTicks={LOG_TICKS}
        xFormat={dartTick}
        xLabel="darts (log scale)"
        showYAxis
        yTicks={Array.from({ length: errors.yDomain[1] - errors.yDomain[0] + 1 }, (_, k) => errors.yDomain[0] + k)}
        yFormat={powerTick}
        tween={false}
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        Solid lines are this run; dashed lines are theory. Errors smaller than {powerTick(errors.yDomain[0])} are drawn on the bottom edge.
      </figcaption>
    </>
  )

  const items: [string, string][] = [
    ['Darts', fmt(r.n)],
    ['Under the curve', fmt(r.hits)],
    ['Estimate', f4(r.estimate)],
    ['True value', r.truth.toFixed(4)],
    ['Error', f4(r.error)],
    ['Standard error', f4(r.se)],
    ['Error in standard errors', r.z === null ? '–' : r.z.toFixed(2)],
  ]
  const verdict =
    r.estimate === null || r.error === null || r.z === null
      ? `No darts yet. Press Play or add samples: each sample is one dart.`
      : `After ${fmt(r.n)} darts the estimate of ${q.text} is ${f4(r.estimate)}, off by ${Math.abs(r.error).toFixed(4)}: ${Math.abs(r.z).toFixed(2)} standard errors, ${r.inBand ? 'inside' : 'outside'} the 95% band.`
  const notes: string[] = []
  if (state.notice) notes.push(state.notice)
  if (r.full) notes.push(`This run has thrown the most darts it can, ${fmt(MAX_DARTS)}. Reset or change a setting to start a new one.`)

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
