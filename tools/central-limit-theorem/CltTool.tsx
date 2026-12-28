'use client'

import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { ShuffleIcon } from '@phosphor-icons/react'
import { Checkbox } from '@/components/controls/Checkbox'
import { NumberField } from '@/components/controls/NumberField'
import { PlaybackBar } from '@/components/controls/PlaybackBar'
import { Segmented } from '@/components/controls/Segmented'
import { Histogram } from '@/components/figures/Histogram'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { usePlayback } from '@/lib/hooks/usePlayback'
import type { SourceId } from '@/lib/stats/sources'
import {
  MAX_MEANS,
  N_MAX,
  N_MIN,
  SAMPLE_MIN,
  SEED_MAX,
  cltReducer,
  createInitialState,
  maxSampleSize,
  meansPicture,
  populationPicture,
  readouts,
  type SetAction,
} from './model'

const fmt = (v: number) => v.toLocaleString('en-US')
const num = (v: number | null) => (v === null ? '–' : v.toFixed(3))

const SOURCE_OPTIONS: { value: SourceId; label: string }[] = [
  { value: 'uniform', label: 'Uniform' },
  { value: 'exponential', label: 'Exponential' },
  { value: 'bernoulli', label: 'Bernoulli' },
  { value: 'lognormal', label: 'Lognormal' },
]
const SOURCE_TEXT: Record<SourceId, string> = {
  uniform: 'uniform from 0 to 1',
  exponential: 'exponential with mean 1',
  bernoulli: 'Bernoulli, 1 with probability 0.1 and 0 otherwise',
  lognormal: 'lognormal, e raised to a standard normal value',
}
const SAMPLING_OPTIONS = [
  { value: 'without', label: 'Without replacement' },
  { value: 'with', label: 'With replacement' },
] as const

const SECONDARY =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

export function CltTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(cltReducer, undefined, () => createInitialState())
  const playback = usePlayback({ onAdvance: (k) => dispatch({ type: 'add', k }), speed: 100 })
  const { pause, playing } = playback
  const s = state.settings
  const r = useMemo(() => readouts(state), [state])
  const top = useMemo(() => populationPicture(state), [state])
  const bottom = useMemo(() => meansPicture(state), [state])
  const finite = s.popMode === 'finite'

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
      <NumberField
        label="Sample size n"
        value={s.n}
        min={SAMPLE_MIN}
        max={maxSampleSize(s)}
        onChange={(v) => set({ type: 'set', key: 'n', value: v })}
        description={`Whole number from ${SAMPLE_MIN} to ${fmt(maxSampleSize(s))}.`}
      />
      <Segmented<SourceId>
        label="Population"
        options={SOURCE_OPTIONS}
        value={s.source}
        onChange={(v) => set({ type: 'set', key: 'source', value: v })}
      />
      <PlaybackBar
        playing={playback.playing}
        onPlayPause={playback.toggle}
        onStep={playback.step}
        onReset={() => {
          playback.reset()
          dispatch({ type: 'reset' })
        }}
      />
    </>
  )

  const assumptions = (
    <>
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

  const popLabel = `Population: ${SOURCE_TEXT[s.source]}${finite ? `, ${fmt(s.N)} values drawn once and kept` : ''}`
  const meansLabel = `Means of ${fmt(r.m)} samples of n = ${fmt(s.n)}`
  const beyond: string[] = []
  if (top.exact && top.outside >= 0.0005) beyond.push(`${(top.outside * 100).toFixed(1)}% of the population lies beyond the top axis.`)
  if (!top.exact && top.outside > 0) beyond.push(`${fmt(top.outside)} of the ${fmt(s.N)} values lie beyond the top axis.`)
  if (bottom.outside > 0) beyond.push(`${fmt(bottom.outside)} of the means lie beyond the bottom axis.`)

  const figure = (
    <>
      <p data-testid="population-label" className="px-6 pt-2 text-small text-graphite">
        {popLabel}
      </p>
      <Histogram
        edges={top.edges}
        counts={top.counts}
        total={top.total}
        normalize="density"
        height={110}
        title={top.exact ? `${popLabel}. Exact probabilities.` : `${popLabel}. Histogram of the stored values.`}
        xLabel="Value"
      />
      <p data-testid="means-label" className="px-6 pt-4 text-small text-graphite">
        {meansLabel}
      </p>
      <Histogram
        edges={bottom.edges}
        counts={bottom.counts}
        total={bottom.total}
        normalize="density"
        density={bottom.curve ?? undefined}
        curveLabel={bottom.curve ? 'Normal curve' : undefined}
        height={220}
        title={`${meansLabel}, with the normal curve the central limit theorem predicts`}
        xLabel="Sample mean"
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        {r.wholePopulation
          ? 'The sample is the whole population: every sample mean equals the population mean, so the means pile up on one value.'
          : r.m === 0
            ? 'No samples yet. Press Play or add samples. The curve is the normal distribution the central limit theorem predicts for the means.'
            : `Each panel has its own axis. ${beyond.join(' ')}`.trim()}
      </figcaption>
    </>
  )

  const readoutItems: [string, string][] = [
    ['Samples drawn', fmt(r.m)],
    ['Mean of the means', num(r.simMean)],
    ['Population mean μ', num(r.popMean)],
    ['SD of the means', num(r.simSd)],
    ['Theory SD of the mean', num(r.theorySd)],
    ['Population SD σ', num(r.popSd)],
    ['Skewness of the means', num(r.simSkewness)],
    ['Theory skewness', num(r.theorySkewness)],
    ['KS distance to the curve', num(r.ks)],
    ['Noise line, 5%', num(r.ksLine)],
  ]
  if (r.sdWithoutFpc !== null) readoutItems.splice(5, 0, ['σ/√n without the correction', num(r.sdWithoutFpc)])

  const verdict =
    r.m === 0
      ? 'No samples yet.'
      : r.wholePopulation
        ? `The sample is the whole population, so every sample mean is ${num(r.popMean)}. There is no spread to compare with a normal curve.`
        : r.constant
          ? `Every value in this population is ${num(r.popMean)}, so every sample mean is too. There is no spread to compare with a normal curve.`
          : r.ks === null || r.ksLine === null
            ? 'No samples yet.'
            : `${fmt(r.m)} sample means: the KS distance to the normal curve is ${num(r.ks)}. ` +
              (r.ksBelowLine
                ? `That is under ${num(r.ksLine)}, a distance chance alone exceeds in about 5% of runs when the means are exactly normal, so at this many samples the histogram cannot be told apart from the curve.`
                : `That is over ${num(r.ksLine)}, a distance chance alone exceeds in only about 5% of runs when the means are exactly normal, so the histogram differs from the curve by more than simulation noise.`)

  const notes: string[] = []
  if (state.notice) notes.push(state.notice)
  if (r.full) notes.push(`This run holds the most sample means it can, ${fmt(MAX_MEANS)}. Reset or change a setting to start a new one.`)
  if (r.sdWithoutFpc !== null && !r.wholePopulation)
    notes.push(
      `Sampling without replacement from ${fmt(s.N)} values: the SD of the mean is ${num(r.theorySd)}, not σ/√n = ${num(r.sdWithoutFpc)}, because each sample is ${((100 * s.n) / s.N).toFixed(1)}% of the population.`,
    )
  if (r.sdWithoutFpc !== null && r.theorySkewness === null && !r.wholePopulation)
    notes.push('Theory skewness is shown only for independent draws: from an infinite population, or with replacement.')
  if (s.source === 'bernoulli')
    notes.push(
      'Each value is 0 or 1, so a sample mean can only be a multiple of 1/n, and the histogram is a row of separate bars. A smooth curve cannot match those steps, so the KS distance shrinks as n grows, not as more samples are added.',
    )

  const readoutsNode = (
    <>
      <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
        {readoutItems.map(([label, value]) => (
          <div key={label} data-readout={label}>
            <dt className="text-small text-graphite">{label}</dt>
            <dd className="text-ui font-medium text-ink tabular-nums">{value}</dd>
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
