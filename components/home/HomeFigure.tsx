'use client'

import { useEffect, useReducer, useRef } from 'react'
import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { IntervalStack } from '@/components/figures/IntervalStack'
import { usePlayback } from '@/lib/hooks/usePlayback'
import { KEEP, ciReducer, createInitialState, figureDomain, readouts } from '@/tools/confidence-intervals/model'

/** One run is KEEP (100) intervals at 20 per second: five seconds, then it stops (WCAG 2.2.2). */
const COUNT = KEEP
const SPEED = 20
const REDUCE = '(prefers-reduced-motion: reduce)'

const fmt = (v: number) => v.toLocaleString('en-US')

const BUTTON =
  'inline-flex min-h-11 items-center gap-2 rounded-control bg-control px-4 text-ui font-medium text-surface enabled:hover:bg-control-hover motion-safe:transition-colors motion-safe:duration-150'

export function HomeFigure() {
  // The confidence interval tool's defaults (D50): normal population, mean 50, n 30, 95%, t interval, seed 12345.
  const [state, dispatch] = useReducer(ciReducer, undefined, () => createInitialState())
  const playback = usePlayback({ onAdvance: (k) => dispatch({ type: 'add', k }), speed: SPEED, limit: COUNT })
  const r = readouts(state)
  const done = playback.total >= COUNT

  // The one animation that starts on its own (DESIGN.md "Overview"). Reduced motion: the end state at once.
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (window.matchMedia(REDUCE).matches) playback.step(COUNT)
    else playback.play()
  }, [playback])

  const onPlayPause = () => {
    if (playback.playing) return playback.pause()
    if (done) {
      // A new run: the next seed, so the picture changes (12345, 12346, ...).
      playback.reset()
      dispatch({ type: 'reseed', seed: state.settings.seed + 1 })
    }
    playback.play()
  }

  return (
    <figure className="border border-hairline bg-surface p-2 sm:p-4">
      <IntervalStack
        intervals={state.intervals.map((iv) => ({ id: iv.index, lo: iv.lo, hi: iv.hi, captured: iv.captured }))}
        truth={r.truth}
        domain={figureDomain(state)}
        title="95% confidence intervals for the mean, samples of n = 30"
        maxRows={COUNT}
        rowHeight={4}
        xLabel="Value"
      />
      <figcaption className="flex flex-col gap-3 px-6 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-small text-graphite">
          Each line is a 95% confidence interval from a new sample of 30. Thick lines with end caps missed the true mean.
        </span>
        <span className="flex items-center gap-4">
          <span
            role="status"
            aria-live={playback.playing ? 'off' : 'polite'}
            aria-atomic="true"
            data-testid="home-count"
            className="text-ui font-medium tabular-nums"
          >
            {r.m === 0 ? 'No intervals yet.' : `${fmt(r.captured)} of ${fmt(r.m)} captured`}
          </span>
          <button type="button" onClick={onPlayPause} className={BUTTON}>
            {playback.playing ? (
              <PauseIcon weight="bold" aria-hidden="true" className="size-4" />
            ) : (
              <PlayIcon weight="bold" aria-hidden="true" className="size-4" />
            )}
            {playback.playing ? 'Pause' : 'Play'}
          </button>
        </span>
      </figcaption>
    </figure>
  )
}
