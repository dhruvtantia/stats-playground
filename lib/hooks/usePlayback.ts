'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPlaybackState, playbackReducer, stepsEmitted, type PlaybackAction, type PlaybackState } from './playbackReducer'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

export type UsePlaybackOptions = {
  /** Called with the number of new steps each time some are emitted (frames, step buttons, finish). */
  onAdvance: (k: number) => void
  /** Steps per second while playing. Read once at mount; change later with setSpeed. Default 20. */
  speed?: number
  /** Stop after this many steps. Read once at mount. Default null (no limit). */
  limit?: number | null
  /** Override the OS setting (dev page, tests). Undefined = follow prefers-reduced-motion. */
  reducedMotion?: boolean
}

export type Playback = {
  playing: boolean
  total: number
  reducedMotion: boolean
  play: () => void
  pause: () => void
  toggle: () => void
  step: (k: number) => void
  reset: () => void
  setSpeed: (stepsPerSecond: number) => void
}

export function usePlayback({ onAdvance, speed = 20, limit = null, reducedMotion: override }: UsePlaybackOptions): Playback {
  const mediaReduced = usePrefersReducedMotion()
  const reducedMotion = override ?? mediaReduced

  const [state, setState] = useState<PlaybackState>(() => createPlaybackState({ speed, limit }))
  const stateRef = useRef(state)
  const onAdvanceRef = useRef(onAdvance)
  useEffect(() => {
    onAdvanceRef.current = onAdvance
  })

  const dispatch = useCallback((action: PlaybackAction) => {
    const prev = stateRef.current
    const next = playbackReducer(prev, action)
    if (next === prev) return
    stateRef.current = next
    setState(next)
    const k = stepsEmitted(prev, next)
    if (k > 0) onAdvanceRef.current(k)
  }, [])

  // One requestAnimationFrame loop, alive only while playing.
  useEffect(() => {
    if (!state.playing) return
    let frameId = 0
    let last = performance.now()
    const frame = (now: number) => {
      dispatch({ type: 'tick', dt: now - last })
      last = now
      if (stateRef.current.playing) frameId = requestAnimationFrame(frame)
    }
    frameId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(frameId)
  }, [state.playing, dispatch])

  // Reduced motion: Play shows the end state at once (finish), or one second's worth of steps when there is no limit.
  const play = useCallback(() => {
    if (!reducedMotion) return dispatch({ type: 'play' })
    if (stateRef.current.limit !== null) dispatch({ type: 'finish' })
    else dispatch({ type: 'step', k: Math.max(1, Math.round(stateRef.current.speed)) })
  }, [dispatch, reducedMotion])
  const pause = useCallback(() => dispatch({ type: 'pause' }), [dispatch])
  const toggle = useCallback(() => (stateRef.current.playing ? pause() : play()), [pause, play])
  const step = useCallback((k: number) => dispatch({ type: 'step', k }), [dispatch])
  const reset = useCallback(() => dispatch({ type: 'reset' }), [dispatch])
  const setSpeed = useCallback((s: number) => dispatch({ type: 'setSpeed', speed: s }), [dispatch])

  return { playing: state.playing, total: state.total, reducedMotion, play, pause, toggle, step, reset, setSpeed }
}
