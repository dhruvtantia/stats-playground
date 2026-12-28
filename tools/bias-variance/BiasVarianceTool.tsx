'use client'

import { useId, useMemo, useReducer, type ReactNode } from 'react'
import { ShuffleIcon } from '@phosphor-icons/react'
import { NumberField } from '@/components/controls/NumberField'
import { Segmented } from '@/components/controls/Segmented'
import { Slider } from '@/components/controls/Slider'
import { Axis } from '@/components/figures/Axis'
import { CurveFigure } from '@/components/figures/CurveFigure'
import { ToolLayout } from '@/components/layout/ToolLayout'
import { scaleLinear } from '@/lib/figures/scale'
import {
  DEGREES,
  FIT_Y,
  MAX_DEGREE,
  NOISES,
  REPEATS,
  SEED_MAX,
  SHOWN_FITS,
  SIZES,
  bvReducer,
  createInitialState,
  errorPicture,
  fitPicture,
  readouts,
  type SetAction,
} from './model'

const NOISE_OPTIONS = NOISES.map((v) => ({ value: v, label: String(v) }))
const SIZE_OPTIONS = SIZES.map((v) => ({ value: v, label: String(v) }))
const FIT_HEIGHT = 240
const ERROR_HEIGHT = 180
const TOP = 8
const BOTTOM = 44
const SECONDARY =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

const f3 = (v: number) => v.toFixed(3)
const f4 = (v: number) => v.toFixed(4)
const SUPERSCRIPT: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
/** Error axis ticks, whole powers of ten. */
const powerTick = (v: number) => (v === 0 ? '1' : v === 1 ? '10' : v === 2 ? '100' : `10${[...String(v)].map((c) => SUPERSCRIPT[c]).join('')}`)

export function BiasVarianceTool({ title, summary, explainer }: { title: string; summary: string; explainer: ReactNode }) {
  const [state, dispatch] = useReducer(bvReducer, undefined, () => createInitialState())
  const s = state.settings
  const r = useMemo(() => readouts(state), [state])
  const fit = useMemo(() => fitPicture(state), [state])
  const errors = useMemo(() => errorPicture(state), [state])
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const set = (action: SetAction) => dispatch(action)

  const controls = (
    <>
      <Slider label="Degree of the polynomial" value={s.degree} min={0} max={MAX_DEGREE} onChange={(value) => set({ type: 'set', key: 'degree', value })} />
      <Segmented<number> label="Noise SD" options={NOISE_OPTIONS} value={s.noise} onChange={(value) => set({ type: 'set', key: 'noise', value })} />
      <Segmented<number> label="Points" options={SIZE_OPTIONS} value={s.n} onChange={(value) => set({ type: 'set', key: 'n', value })} />
    </>
  )

  const assumptions = (
    <div className="flex items-end gap-2">
      <NumberField label="Seed" value={s.seed} min={0} max={SEED_MAX} onChange={(value) => set({ type: 'set', key: 'seed', value })} />
      <button type="button" className={SECONDARY} onClick={() => dispatch({ type: 'reseed', seed: crypto.getRandomValues(new Uint32Array(1))[0] })}>
        <ShuffleIcon weight="bold" aria-hidden="true" className="size-4" />
        New data
      </button>
    </div>
  )

  // The fit panel, in plot units: x 0 to 100, y 0 (top) to FIT_HEIGHT; strokes do not scale.
  const sx = scaleLinear([0, 1], [0, 100])
  const sy = scaleLinear(FIT_Y, [FIT_HEIGHT, 0])
  const line = (ys: readonly number[]) => fit.xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(3)} ${sy(ys[i]).toFixed(3)}`).join(' ')
  const dots = fit.points.xs.map((x, i) => `M ${sx(x).toFixed(3)} ${sy(fit.points.ys[i]).toFixed(3)} h 0`).join(' ')
  const xAxis = scaleLinear([0, 1], [0, 100])
  const yAxis = scaleLinear(FIT_Y, [TOP + FIT_HEIGHT, TOP])

  const figure = (
    <>
      <p data-testid="fit-label" className="px-6 pb-3 pt-2 text-small text-graphite">
        Your {s.n} points (dots) come from the dashed curve, y = sin 2πx, plus noise with SD {s.noise}. The solid line is the degree {s.degree} polynomial fitted to them; the faint lines are the fits to {SHOWN_FITS} other data sets drawn the same way, and the dotted line is the average of {REPEATS} fits.
      </p>
      <div className="pl-10 pr-6">
        <svg role="img" aria-labelledby={`${uid}-fit`} data-testid="fit-plot" className="block w-full overflow-visible" height={TOP + FIT_HEIGHT + BOTTOM}>
          <title id={`${uid}-fit`}>{`${s.n} noisy points from sin 2πx with the degree ${s.degree} least-squares polynomial through them, the fits to ${SHOWN_FITS} other data sets and the average of ${REPEATS} fits.`}</title>
          <svg x="0" y={TOP} width="100%" height={FIT_HEIGHT} viewBox={`0 0 100 ${FIT_HEIGHT}`} preserveAspectRatio="none" overflow="hidden">
            <g data-mark="others">
              {fit.others.map((ys, k) => (
                <path key={k} d={line(ys)} fill="none" className="stroke-graphite" strokeOpacity={0.45} strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            <path data-mark="truth" d={line(fit.truth)} fill="none" className="stroke-graphite" strokeWidth={1.5} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
            <path data-mark="mean" d={line(fit.mean)} fill="none" className="stroke-ink" strokeWidth={2} strokeDasharray="0.5 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path data-mark="fit" d={line(fit.fit)} fill="none" className="stroke-ink" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <path data-mark="points" d={dots} fill="none" className="stroke-ink" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <Axis scale={xAxis} orientation="bottom" position={TOP + FIT_HEIGHT + 4} label="x" />
          <Axis scale={yAxis} orientation="left" position={0} />
          <text x={4} y={TOP + 12} className="fill-graphite font-sans text-small">
            y
          </text>
        </svg>
      </div>
      <p data-testid="error-label" className="px-6 pt-4 text-small text-graphite">
        Error against the degree, on a log scale: training error and test error of your fit, and the test error expected over many data sets
      </p>
      <CurveFigure
        title={`Training error, test error and expected test error against the degree from 0 to ${MAX_DEGREE}, on a log scale; the expected test error is lowest at degree ${r.bestDegree}.`}
        domain={[0, MAX_DEGREE]}
        yMin={errors.yMin}
        yMax={errors.yMax}
        curves={[
          { id: 'expected', xs: DEGREES, ys: errors.expectedTest, style: 'dashed' },
          { id: 'train', xs: DEGREES, ys: errors.train, style: 'dotted' },
          { id: 'test', xs: DEGREES, ys: errors.test },
        ]}
        markers={[{ x: s.degree, label: `degree ${s.degree}`, dashed: true }]}
        height={ERROR_HEIGHT}
        xTicks={DEGREES}
        xLabel="degree"
        showYAxis
        yTicks={Array.from({ length: errors.yMax - errors.yMin + 1 }, (_, k) => errors.yMin + k)}
        yFormat={powerTick}
        tween={false}
      />
      <figcaption data-testid="figure-caption" className="px-6 pt-2 text-small text-graphite">
        Solid: test error of your fit. Dotted: its training error. Dashed: the expected test error, noise + bias² + variance. Errors below {powerTick(errors.yMin)} are drawn on the bottom edge.
      </figcaption>
    </>
  )

  const items: [string, string][] = [
    ['Training error', f4(r.train)],
    ['Test error', f4(r.test)],
    ['Bias²', f4(r.theory.bias2)],
    ['Variance', f4(r.theory.variance)],
    ['Noise', f4(s.noise * s.noise)],
    ['Expected test error', f4(r.theory.expectedTest)],
    [`Bias² from ${REPEATS} fits`, f4(r.simBias2)],
    [`Variance from ${REPEATS} fits`, f4(r.simVariance)],
  ]
  let verdict = `Degree ${s.degree}: training error ${f3(r.train)} and test error ${f3(r.test)} for your data. Over many data sets the expected test error is ${f3(r.theory.expectedTest)}, lowest at degree ${r.bestDegree} (${f3(r.bestTest)}).`
  if (s.degree > r.bestDegree) verdict += ' Above that degree the variance added costs more than the bias removed: the fit is overfitting.'
  else if (s.degree < r.bestDegree) verdict += ' Below it the polynomial is too stiff to follow the curve: bias dominates.'
  const notes: string[] = []
  if (state.notice) notes.push(state.notice)
  if (s.degree === s.n - 1) notes.push(`With ${s.n} points, degree ${s.degree} goes through every point: the training error is 0 whatever the noise.`)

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
