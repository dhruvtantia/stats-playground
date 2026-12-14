// Confidence interval tool model (B2): settings, a pure reducer, validation with visitor-facing messages,
// and the derived numbers the UI shows. Statistics come only from lib/stats/simulate-ci (D50).
// Invariants: an accepted change of any setting clears the run; a rejected value changes only the notice;
// the same seed and actions give identical state; only the last KEEP intervals are kept but all are counted.
import type { IntervalMethod } from '@/lib/stats/intervals'
import {
  addTallies,
  coverageBand,
  emptyTally,
  expectedWidth,
  makeSource,
  runIntervals,
  zWithSCoverage,
  type Shape,
  type SimInterval,
  type SimSetup,
  type Source,
  type Tally,
} from '@/lib/stats/simulate-ci'

export const LEVELS = [0.8, 0.9, 0.95, 0.99] as const // Q8: four presets (D49)
export type Level = (typeof LEVELS)[number]
export const SHAPES: readonly Shape[] = ['normal', 'skewed', 'uniform']
export const METHODS: readonly IntervalMethod[] = ['z', 't', 'z-with-s']
export const N_MIN = 2
export const N_MAX = 100_000
export const SAMPLE_MIN = 2
export const SAMPLE_MAX = 500
export const SEED_MAX = 4_294_967_295
export const KEEP = 100
export const DEFAULT_SEED = 12345
export const DEFAULT_FINITE_N = 1000 // Q7: used when the visitor switches to a finite population (D49)

export type PopMode = 'infinite' | 'finite'

export interface Settings {
  shape: Shape
  popMode: PopMode
  /** Population size used when popMode is 'finite'; kept while 'infinite'. */
  N: number
  n: number
  level: Level
  method: IntervalMethod
  replace: boolean
  fpc: boolean
  seed: number
}

export interface CiState {
  settings: Settings
  source: Source
  /** The last KEEP intervals, oldest first. */
  intervals: SimInterval[]
  /** Counts every interval since the last reset. */
  tally: Tally
  /** One sentence shown to the visitor after the tool changed or refused a value; null when there is none. */
  notice: string | null
}

export type SetAction = { [K in keyof Settings]: { type: 'set'; key: K; value: Settings[K] } }[keyof Settings]
export type CiAction = SetAction | { type: 'add'; k: number } | { type: 'reset' } | { type: 'reseed'; seed: number }

export const DEFAULT_SETTINGS: Settings = {
  shape: 'normal',
  popMode: 'infinite',
  N: DEFAULT_FINITE_N,
  n: 30,
  level: 0.95,
  method: 't',
  replace: false,
  fpc: true,
  seed: DEFAULT_SEED,
}

const fmt = (x: number): string => x.toLocaleString('en-US')

const isIntIn = (v: unknown, lo: number, hi: number): boolean =>
  typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi

const isFiniteWithout = (s: Settings): boolean => s.popMode === 'finite' && !s.replace

export function populationSize(s: Settings): number {
  return s.popMode === 'infinite' ? Infinity : s.N
}

export function maxSampleSize(s: Settings): number {
  return isFiniteWithout(s) ? Math.min(SAMPLE_MAX, s.N) : SAMPLE_MAX
}

export function setupOf(s: Settings): SimSetup {
  return { n: s.n, level: s.level, method: s.method, replace: s.replace, fpc: s.fpc }
}

/** The first rule the settings break, as a message for the visitor; null when they are valid. */
export function checkSettings(s: Settings): string | null {
  if (!SHAPES.includes(s.shape)) return 'Choose a population shape.'
  if (s.popMode !== 'infinite' && s.popMode !== 'finite') return 'Choose a population size.'
  if (!isIntIn(s.N, N_MIN, N_MAX)) return `Population size must be a whole number from ${fmt(N_MIN)} to ${fmt(N_MAX)}.`
  if (!isIntIn(s.n, SAMPLE_MIN, SAMPLE_MAX)) {
    return `Sample size must be a whole number from ${fmt(SAMPLE_MIN)} to ${fmt(SAMPLE_MAX)}.`
  }
  if (isFiniteWithout(s) && s.n > s.N) {
    return `Without replacement the sample size can be at most the population size, ${fmt(s.N)}.`
  }
  if (!(LEVELS as readonly number[]).includes(s.level)) return 'Choose 80%, 90%, 95% or 99%.'
  if (!METHODS.includes(s.method)) return 'Choose an interval type.'
  if (typeof s.replace !== 'boolean' || typeof s.fpc !== 'boolean') return 'Choose a sampling option.'
  if (!isIntIn(s.seed, 0, SEED_MAX)) return `Seed must be a whole number from 0 to ${fmt(SEED_MAX)}.`
  return null
}

export function createInitialState(overrides: Partial<Settings> = {}): CiState {
  const settings: Settings = { ...DEFAULT_SETTINGS, ...overrides }
  const message = checkSettings(settings)
  if (message !== null) throw new RangeError(message)
  return {
    settings,
    source: makeSource(settings.shape, populationSize(settings), settings.seed),
    intervals: [],
    tally: emptyTally(),
    notice: null,
  }
}

/** Finite, without replacement, with the correction, and n = N: every sample is the whole population. */
export function isWholePopulation(state: CiState): boolean {
  const s = state.settings
  return isFiniteWithout(s) && s.fpc && s.n === s.N
}

function applySet(state: CiState, action: SetAction): CiState {
  const old = state.settings
  if (Object.is(old[action.key], action.value)) return state
  const next: Settings = { ...old, [action.key]: action.value }
  let notice: string | null = null
  if (isFiniteWithout(next) && next.n > next.N && action.key !== 'n') {
    next.n = next.N
    notice = `Sample size lowered to ${fmt(next.N)} so it is not larger than the population.`
  }
  const message = checkSettings(next)
  if (message !== null) {
    return state.notice === message ? state : { ...state, notice: message }
  }
  const rebuild =
    next.shape !== old.shape ||
    populationSize(next) !== populationSize(old) ||
    (next.popMode === 'finite' && next.seed !== old.seed)
  return {
    settings: next,
    source: rebuild ? makeSource(next.shape, populationSize(next), next.seed) : state.source,
    intervals: [],
    tally: emptyTally(),
    notice,
  }
}

export function ciReducer(state: CiState, action: CiAction): CiState {
  switch (action.type) {
    case 'set':
      return applySet(state, action)
    case 'reseed':
      return applySet(state, { type: 'set', key: 'seed', value: action.seed })
    case 'reset':
      if (state.tally.m === 0 && state.notice === null) return state
      return { ...state, intervals: [], tally: emptyTally(), notice: null }
    case 'add': {
      const { k } = action
      if (!(Number.isInteger(k) && k >= 1) || isWholePopulation(state)) return state
      const { settings } = state
      const { tally, last } = runIntervals(state.source, setupOf(settings), settings.seed, state.tally.m, k, KEEP)
      return {
        ...state,
        intervals: [...state.intervals, ...last].slice(-KEEP),
        tally: addTallies(state.tally, tally),
      }
    }
    default:
      return state
  }
}

export interface Readouts {
  m: number
  captured: number
  missed: number
  observed: number | null
  promised: Level
  bandHalfWidth: number | null
  inBand: boolean | null
  meanWidth: number | null
  expectedWidth: number
  theoryCoverage: number | null
  truth: number
  fpcIgnored: boolean
  widthIsApproximate: boolean
}

export function readouts(state: CiState): Readouts {
  const { settings: s, source, tally } = state
  const { m, captured } = tally
  const observed = m === 0 ? null : captured / m
  const band = m === 0 ? null : coverageBand(s.level, m)
  const normalInfinite = s.shape === 'normal' && s.popMode === 'infinite'
  return {
    m,
    captured,
    missed: m - captured,
    observed,
    promised: s.level,
    bandHalfWidth: band === null ? null : band.halfWidth,
    inBand: band === null || observed === null ? null : band.lo <= observed && observed <= band.hi,
    meanWidth: m === 0 ? null : tally.widthSum / m,
    expectedWidth: expectedWidth(source, setupOf(s)),
    theoryCoverage: s.method === 'z-with-s' && normalInfinite ? zWithSCoverage(s.n, s.level) : null,
    truth: source.mean,
    fpcIgnored: isFiniteWithout(s) && !s.fpc,
    widthIsApproximate: s.method !== 'z' && !normalInfinite,
  }
}

/** The figure's x range, fixed for the settings so the axis never moves while intervals are added. */
export function figureDomain(state: CiState): [number, number] {
  const { settings: s, source } = state
  const truth = source.mean
  const sigma = source.sigma
  if (isWholePopulation(state)) return [truth - sigma, truth + sigma]
  const f = isFiniteWithout(s) && s.fpc ? Math.sqrt((s.N - s.n) / (s.N - 1)) : 1
  const h = expectedWidth(source, setupOf(s)) / 2 + (3 * sigma * f) / Math.sqrt(s.n)
  return [truth - h, truth + h]
}
