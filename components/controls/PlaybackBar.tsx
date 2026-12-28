'use client'

import { ArrowCounterClockwiseIcon, PauseIcon, PlayIcon, PlusIcon } from '@phosphor-icons/react'

export type PlaybackBarProps = {
  playing: boolean
  onPlayPause: () => void
  onStep: (k: number) => void
  onReset: () => void
  steps?: readonly number[] // default [1, 1000]
  /** What one step adds, singular and plural. Default ['sample', 'samples']. */
  unit?: readonly [string, string]
  disabled?: boolean
}

export function stepLabel(k: number, unit: readonly [string, string] = ['sample', 'samples']): string {
  return k === 1 ? `Add 1 ${unit[0]}` : `Add ${k.toLocaleString('en-US')} ${unit[1]}`
}

const BASE =
  'inline-flex min-h-11 items-center gap-2 rounded-control px-4 text-ui font-medium disabled:cursor-not-allowed disabled:opacity-50'
const PRIMARY = `${BASE} bg-control text-surface enabled:hover:bg-control-hover motion-safe:transition-colors motion-safe:duration-150`
const SECONDARY = `${BASE} border border-control-border bg-surface text-ink enabled:hover:border-ink enabled:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150`

export function PlaybackBar({ playing, onPlayPause, onStep, onReset, steps = [1, 1000], unit, disabled }: PlaybackBarProps) {
  return (
    <div role="group" aria-label="Playback" className="flex flex-wrap gap-2">
      <button type="button" disabled={disabled} onClick={onPlayPause} className={PRIMARY}>
        {playing ? (
          <PauseIcon weight="bold" aria-hidden="true" className="size-4" />
        ) : (
          <PlayIcon weight="bold" aria-hidden="true" className="size-4" />
        )}
        {playing ? 'Pause' : 'Play'}
      </button>
      {steps.map((k) => (
        <button key={k} type="button" disabled={disabled} onClick={() => onStep(k)} className={SECONDARY}>
          <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
          {stepLabel(k, unit)}
        </button>
      ))}
      <button type="button" disabled={disabled} onClick={onReset} className={SECONDARY}>
        <ArrowCounterClockwiseIcon weight="bold" aria-hidden="true" className="size-4" />
        Reset
      </button>
    </div>
  )
}
