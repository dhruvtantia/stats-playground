'use client'

import { useId, useReducer, type ReactNode } from 'react'
import { ShuffleIcon } from '@phosphor-icons/react'
import { NumberField } from '@/components/controls/NumberField'
import { PlaybackBar } from '@/components/controls/PlaybackBar'
import { Segmented } from '@/components/controls/Segmented'
import { IntervalStack } from '@/components/figures/IntervalStack'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { usePlayback } from '@/lib/hooks/usePlayback'
import type { IntervalMethod } from '@/lib/stats/intervals'
import type { Shape } from '@/lib/stats/simulate-ci'
import {
  KEEP,
  LEVELS,
  N_MAX,
  N_MIN,
  SAMPLE_MIN,
  SEED_MAX,
  ciReducer,
  createInitialState,
  figureDomain,
  isWholePopulation,
  maxSampleSize,
  readouts,
  type Level,
  type SetAction,
} from './model'

const fmt = (v: number) => v.toLocaleString('en-US')
const pct = (p: number, digits: number) => `${(p * 100).toFixed(digits)}%`
const levelLabel = (l: number) => `${Math.round(l * 100)}%`

const SHAPE_OPTIONS: { value: Shape; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'skewed', label: 'Skewed' },
  { value: 'uniform', label: 'Uniform' },
]
const METHOD_OPTIONS: { value: IntervalMethod; label: string }[] = [
  { value: 'z', label: 'z, σ known' },
  { value: 't', label: 't' },
  { value: 'z-with-s', label: 'z with s' },
]
const LEVEL_OPTIONS = LEVELS.map((l) => ({ value: l, label: levelLabel(l) }))
const SAMPLING_OPTIONS = [
  { value: 'without', label: 'Without replacement' },
  { value: 'with', label: 'With replacement' },
] as const

const CHECK = 'inline-flex min-h-11 cursor-pointer items-center gap-2 text-ui has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50'
const SECONDARY =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink'

function Checkbox(props: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; reason?: string }) {
  const reasonId = useId()
  const showReason = props.disabled && !!props.reason
  return (
    <div className="flex flex-col">
      <label className={CHECK}>
        <input
          type="checkbox"
          checked={props.checked}
          disabled={props.disabled}
          aria-describedby={showReason ? reasonId : undefined}
          onChange={(e) => props.onChange(e.currentTarget.checked)}
          className="size-5 accent-control"
        />
        {props.label}
      </label>
      {showReason ? (
        <p id={reasonId} className="text-small text-graphite">
          {props.reason}
        </p>
      ) : null}
    </div>
  )
}

export function CiTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(ciReducer, undefined, () => createInitialState())
  const playback = usePlayback({ onAdvance: (k) => dispatch({ type: 'add', k }) })
  const s = state.settings
  const r = readouts(state)
  const whole = isWholePopulation(state)
  const finite = s.popMode === 'finite'

  const set = (action: SetAction) => {
    playback.pause()
    dispatch(action)
  }

  const controls = (
    <>
      <NumberField
        label="Sample size n"
        value={s.n}
        min={SAMPLE_MIN}
        max={maxSampleSize(s)}
        onChange={(v) => set({ type: 'set', key: 'n', value: v })}
        description={`Whole number from ${SAMPLE_MIN} to ${fmt(maxSampleSize(s))}.`}
      />
      <Segmented<Level>
        label="Confidence level"
        options={LEVEL_OPTIONS}
        value={s.level}
        onChange={(v) => set({ type: 'set', key: 'level', value: v })}
      />
      <PlaybackBar
        playing={playback.playing}
        onPlayPause={playback.toggle}
        onStep={playback.step}
        onReset={() => {
          playback.reset()
          dispatch({ type: 'reset' })
        }}
        disabled={whole}
      />
    </>
  )

  const assumptions = (
    <>
      <Segmented<Shape>
        label="Population shape"
        options={SHAPE_OPTIONS}
        value={s.shape}
        onChange={(v) => set({ type: 'set', key: 'shape', value: v })}
      />
      <Checkbox
        label="Treat the population as infinite"
        checked={!finite}
        onChange={(v) => set({ type: 'set', key: 'popMode', value: v ? 'infinite' : 'finite' })}
      />
      <NumberField
        label="Population size N"
        value={s.N}
        min={N_MIN}
        max={N_MAX}
        disabled={!finite}
        onChange={(v) => set({ type: 'set', key: 'N', value: v })}
        description={`Whole number from ${fmt(N_MIN)} to ${fmt(N_MAX)}.`}
      />
      <Segmented
        label="Sampling"
        options={SAMPLING_OPTIONS}
        value={s.replace ? 'with' : 'without'}
        onChange={(v) => set({ type: 'set', key: 'replace', value: v === 'with' })}
        disabled={!finite}
        disabledReason="Only matters when the population is finite."
      />
      <Checkbox
        label="Finite population correction"
        checked={s.fpc}
        onChange={(v) => set({ type: 'set', key: 'fpc', value: v })}
        disabled={!finite || s.replace}
        reason={!finite ? 'Only applies to a finite population.' : 'Only applies when sampling without replacement.'}
      />
      <Segmented<IntervalMethod>
        label="Interval type"
        options={METHOD_OPTIONS}
        value={s.method}
        onChange={(v) => set({ type: 'set', key: 'method', value: v })}
      />
      <div className="flex items-end gap-2">
        <NumberField
          label="Seed"
          value={s.seed}
          min={0}
          max={SEED_MAX}
          onChange={(v) => set({ type: 'set', key: 'seed', value: v })}
        />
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
    </>
  )

  const figure = (
    <>
      <IntervalStack
        intervals={state.intervals.map((iv) => ({ id: iv.index, lo: iv.lo, hi: iv.hi, captured: iv.captured }))}
        truth={r.truth}
        domain={figureDomain(state)}
        title={`${levelLabel(s.level)} confidence intervals for the mean, samples of n = ${fmt(s.n)}`}
        maxRows={KEEP}
        rowHeight={5}
        xLabel="Value"
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        {whole
          ? 'The sample is the whole population: every sample mean equals the true mean, so the interval has zero width. Lower n to draw intervals.'
          : r.m === 0
            ? 'No intervals yet. Press Play or add samples.'
            : `Showing the last ${fmt(Math.min(r.m, KEEP))} of ${fmt(r.m)} intervals, newest at the top.`}
      </figcaption>
    </>
  )

  const dash = '–'
  const readoutItems: [string, string, string?][] = [
    ['Captured', `${fmt(r.captured)} of ${fmt(r.m)}`],
    ['Missed', fmt(r.missed), 'text-missed-text'],
    ['Observed', r.observed === null ? dash : pct(r.observed, 1)],
    ['Promised', levelLabel(r.promised)],
    ['Simulation error band', r.bandHalfWidth === null ? dash : `± ${(r.bandHalfWidth * 100).toFixed(1)} points`],
    ['Mean width', r.meanWidth === null ? dash : r.meanWidth.toFixed(2)],
    ['Expected width', r.expectedWidth.toFixed(2)],
    ['True mean', r.truth.toFixed(2)],
  ]
  if (r.theoryCoverage !== null) readoutItems.push(['Theory for this method', pct(r.theoryCoverage, 1)])

  const verdict =
    r.m === 0 || r.observed === null || r.bandHalfWidth === null
      ? 'No intervals yet.'
      : `${fmt(r.captured)} of ${fmt(r.m)} intervals captured the true mean (${pct(r.observed, 1)}). ` +
        (r.inBand
          ? `That is inside the simulation error band, ${levelLabel(r.promised)} ± ${(r.bandHalfWidth * 100).toFixed(1)} points, so the gap is the size chance produces.`
          : `That is outside the simulation error band, ${levelLabel(r.promised)} ± ${(r.bandHalfWidth * 100).toFixed(1)} points: chance alone rarely produces a gap this large.`)

  const notes: string[] = []
  if (state.notice) notes.push(state.notice)
  if (r.fpcIgnored)
    notes.push(
      `The finite population correction is off. The sample is ${pct(s.n / s.N, 0)} of the population, so the intervals are wider than they need to be and capture the mean more often than promised.`,
    )
  if (s.method === 'z-with-s')
    notes.push(
      'z with s uses the normal critical value with an estimated standard deviation. At small n the intervals are too narrow and capture the mean less often than promised.',
    )
  if (r.widthIsApproximate)
    notes.push('Expected width is exact for a normal population drawn from the distribution; for these settings it is an approximation.')

  const readoutsNode = (
    <>
      <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
        {readoutItems.map(([label, value, cls]) => (
          <div key={label} data-readout={label}>
            <dt className="text-small text-graphite">{label}</dt>
            <dd className={`text-ui font-medium tabular-nums ${cls ?? 'text-ink'}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p
        role="status"
        aria-live={playback.playing ? 'off' : 'polite'}
        aria-atomic="true"
        data-testid="verdict"
        className="w-full max-w-[62ch] text-ui"
      >
        {verdict}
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

  return (
    <ToolLayout
      title={title}
      promise={summary}
      controls={controls}
      assumptions={assumptions}
      figure={figure}
      readouts={readoutsNode}
      prose={explainer}
    />
  )
}
