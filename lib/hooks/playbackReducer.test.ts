import { describe, expect, it } from 'vitest'
import {
  MAX_TICK_MS,
  createPlaybackState,
  playbackReducer,
  stepsEmitted,
  type PlaybackAction,
  type PlaybackState,
} from './playbackReducer'

const run = (s: PlaybackState, actions: PlaybackAction[]) => actions.reduce(playbackReducer, s)
const ticks = (n: number, dt: number): PlaybackAction[] => Array.from({ length: n }, () => ({ type: 'tick', dt }))

describe('createPlaybackState', () => {
  it('has the documented defaults', () => {
    expect(createPlaybackState()).toEqual({ playing: false, speed: 20, carry: 0, total: 0, limit: null })
  })
  it('rejects a speed that is not a positive number', () => {
    for (const speed of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => createPlaybackState({ speed })).toThrow(RangeError)
    }
  })
  it('rejects a limit that is not a positive integer', () => {
    for (const limit of [0, -5, 2.5, Number.NaN]) {
      expect(() => createPlaybackState({ limit })).toThrow(RangeError)
    }
  })
})

describe('tick', () => {
  it('does nothing while paused (same object back)', () => {
    const s = createPlaybackState()
    expect(playbackReducer(s, { type: 'tick', dt: 100 })).toBe(s)
  })
  it('emits speed x seconds steps while playing', () => {
    const s = run(createPlaybackState({ speed: 20 }), [{ type: 'play' }, { type: 'tick', dt: 100 }])
    expect(s.total).toBe(2)
    expect(s.carry).toBe(0)
    expect(s.playing).toBe(true)
  })
  it(`caps one tick at ${MAX_TICK_MS} ms (a hidden tab does not dump a burst)`, () => {
    expect(MAX_TICK_MS).toBe(100)
    const s = run(createPlaybackState({ speed: 20 }), [{ type: 'play' }, { type: 'tick', dt: 5000 }])
    expect(s.total).toBe(2)
  })
  it('carries fractional steps between frames', () => {
    const s = run(createPlaybackState({ speed: 20 }), [{ type: 'play' }, ...ticks(4, 16)])
    expect(s.total).toBe(1)
    expect(s.carry).toBeCloseTo(0.28, 10)
  })
  it('ignores a zero, negative or NaN dt', () => {
    const s = playbackReducer(createPlaybackState(), { type: 'play' })
    for (const dt of [0, -16, Number.NaN]) expect(playbackReducer(s, { type: 'tick', dt })).toBe(s)
  })
  it('stops exactly at the limit', () => {
    const s = run(createPlaybackState({ speed: 1000, limit: 50 }), [{ type: 'play' }, { type: 'tick', dt: 100 }])
    expect(s).toEqual({ playing: false, speed: 1000, carry: 0, total: 50, limit: 50 })
  })
  it('is reproducible: 60 frames of 16.6667 ms at 30 per second give 30 steps', () => {
    const s = run(createPlaybackState({ speed: 30 }), [{ type: 'play' }, ...ticks(60, 16.6667)])
    expect(s.total).toBe(30)
  })
})

describe('play, pause, toggle', () => {
  it('play at the limit keeps it paused (same object back)', () => {
    const s = run(createPlaybackState({ limit: 5 }), [{ type: 'step', k: 5 }])
    expect(s.total).toBe(5)
    expect(playbackReducer(s, { type: 'play' })).toBe(s)
  })
  it('pause when paused and play when playing return the same object', () => {
    const paused = createPlaybackState()
    expect(playbackReducer(paused, { type: 'pause' })).toBe(paused)
    const playing = playbackReducer(paused, { type: 'play' })
    expect(playbackReducer(playing, { type: 'play' })).toBe(playing)
  })
  it('toggle flips playing', () => {
    const a = playbackReducer(createPlaybackState(), { type: 'toggle' })
    expect(a.playing).toBe(true)
    expect(playbackReducer(a, { type: 'toggle' }).playing).toBe(false)
  })
})

describe('step', () => {
  it('adds k without starting playback', () => {
    const s = playbackReducer(createPlaybackState(), { type: 'step', k: 1 })
    expect(s.total).toBe(1)
    expect(s.playing).toBe(false)
  })
  it('keeps playing when it stays below the limit', () => {
    const s = run(createPlaybackState({ limit: 100 }), [{ type: 'play' }, { type: 'step', k: 10 }])
    expect(s.total).toBe(10)
    expect(s.playing).toBe(true)
  })
  it('clamps to the limit and stops', () => {
    const s = run(createPlaybackState({ limit: 50 }), [{ type: 'play' }, { type: 'step', k: 1 }, { type: 'step', k: 1000 }])
    expect(s.total).toBe(50)
    expect(s.playing).toBe(false)
  })
  it('has no ceiling when limit is null', () => {
    expect(playbackReducer(createPlaybackState(), { type: 'step', k: 1000 }).total).toBe(1000)
  })
  it('ignores k that is not a positive integer', () => {
    const s = createPlaybackState()
    for (const k of [0, -1, 1.5, Number.NaN]) expect(playbackReducer(s, { type: 'step', k })).toBe(s)
  })
})

describe('reset, finish, setSpeed', () => {
  it('reset clears the count and keeps speed and limit', () => {
    const s = run(createPlaybackState({ speed: 40, limit: 200 }), [{ type: 'play' }, { type: 'step', k: 30 }, { type: 'tick', dt: 10 }, { type: 'reset' }])
    expect(s).toEqual({ playing: false, speed: 40, carry: 0, total: 0, limit: 200 })
  })
  it('finish jumps to the limit (the reduced-motion end state)', () => {
    const s = run(createPlaybackState({ limit: 50 }), [{ type: 'play' }, { type: 'finish' }])
    expect(s).toEqual({ playing: false, speed: 20, carry: 0, total: 50, limit: 50 })
  })
  it('finish without a limit does nothing', () => {
    const s = createPlaybackState()
    expect(playbackReducer(s, { type: 'finish' })).toBe(s)
  })
  it('setSpeed accepts positive numbers only', () => {
    const s = createPlaybackState()
    expect(playbackReducer(s, { type: 'setSpeed', speed: 60 }).speed).toBe(60)
    for (const speed of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(playbackReducer(s, { type: 'setSpeed', speed })).toBe(s)
    }
  })
})

describe('stepsEmitted', () => {
  it('is the increase in total, never negative', () => {
    const a = run(createPlaybackState(), [{ type: 'step', k: 3 }])
    const b = playbackReducer(a, { type: 'step', k: 7 })
    expect(stepsEmitted(a, b)).toBe(7)
    expect(stepsEmitted(b, playbackReducer(b, { type: 'reset' }))).toBe(0)
  })
})

describe('purity', () => {
  it('never mutates the state it is given', () => {
    const s = Object.freeze(playbackReducer(createPlaybackState({ limit: 100 }), { type: 'play' }))
    const actions: PlaybackAction[] = [
      { type: 'play' }, { type: 'pause' }, { type: 'toggle' }, { type: 'tick', dt: 16 },
      { type: 'step', k: 3 }, { type: 'reset' }, { type: 'finish' }, { type: 'setSpeed', speed: 5 },
    ]
    for (const a of actions) expect(() => playbackReducer(s, a)).not.toThrow()
    expect(s).toEqual({ playing: true, speed: 20, carry: 0, total: 0, limit: 100 })
  })
})
