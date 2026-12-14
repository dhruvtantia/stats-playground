export const MAX_TICK_MS = 100

export type PlaybackState = {
  readonly playing: boolean
  readonly speed: number // steps per second, > 0
  readonly carry: number // fractional steps owed, in [0, 1)
  readonly total: number // steps emitted since the last reset
  readonly limit: number | null // stop after this many steps; null = no limit
}

export type PlaybackAction =
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'toggle' }
  | { type: 'tick'; dt: number } // ms since the previous frame
  | { type: 'step'; k: number }
  | { type: 'reset' }
  | { type: 'finish' }
  | { type: 'setSpeed'; speed: number }

export function createPlaybackState(opts: { speed?: number; limit?: number | null } = {}): PlaybackState {
  const speed = opts.speed ?? 20
  const limit = opts.limit ?? null
  if (!Number.isFinite(speed) || speed <= 0) throw new RangeError('speed must be a finite number > 0')
  if (limit !== null && !(Number.isInteger(limit) && limit >= 1)) {
    throw new RangeError('limit must be null or an integer >= 1')
  }
  return { playing: false, speed, carry: 0, total: 0, limit }
}

function atLimit(s: PlaybackState): boolean {
  return s.limit !== null && s.total >= s.limit
}

function add(s: PlaybackState, k: number, carry: number): PlaybackState {
  if (s.limit === null) return { ...s, total: s.total + k, carry }
  const added = Math.min(k, s.limit - s.total)
  const total = s.total + added
  if (total >= s.limit) return { ...s, total: s.limit, carry: 0, playing: false }
  return { ...s, total, carry }
}

export function playbackReducer(state: PlaybackState, action: PlaybackAction): PlaybackState {
  switch (action.type) {
    case 'play':
      return state.playing || atLimit(state) ? state : { ...state, playing: true }
    case 'pause':
      return state.playing ? { ...state, playing: false } : state
    case 'toggle':
      return playbackReducer(state, { type: state.playing ? 'pause' : 'play' })
    case 'tick': {
      if (!state.playing || !(action.dt > 0)) return state
      const c = state.carry + (state.speed * Math.min(action.dt, MAX_TICK_MS)) / 1000
      const k = Math.floor(c)
      return add(state, k, c - k)
    }
    case 'step':
      if (!Number.isInteger(action.k) || action.k < 1 || atLimit(state)) return state
      return add(state, action.k, state.carry)
    case 'reset':
      if (!state.playing && state.carry === 0 && state.total === 0) return state
      return { ...state, playing: false, carry: 0, total: 0 }
    case 'finish':
      if (state.limit === null) return state
      if (state.total === state.limit && !state.playing) return state
      return { ...state, total: state.limit, carry: 0, playing: false }
    case 'setSpeed':
      return Number.isFinite(action.speed) && action.speed > 0 && action.speed !== state.speed
        ? { ...state, speed: action.speed }
        : state
  }
}

export function stepsEmitted(prev: PlaybackState, next: PlaybackState): number {
  return Math.max(0, next.total - prev.total)
}
