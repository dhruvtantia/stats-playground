// Central limit theorem tool model (C3): settings, a pure reducer, validation with visitor-facing messages,
// the readouts, and the two histograms the UI draws. Statistics come only from lib/stats (clt, sources, descriptive,
// distributions); binning from lib/figures/bins. Same invariants as the confidence interval model (D50): an accepted
// change of any setting clears the run; a rejected value changes only the notice; the same seed and actions give
// identical state; at most MAX_MEANS sample means are kept (D57).
import { binCounts, equalWidthEdges } from '@/lib/figures/bins'
import { mean, sd } from '@/lib/stats/descriptive'
import { normalPdf } from '@/lib/stats/distributions'
import { ksCritical, ksDistanceToNormal, makeCltSource, meanTheory, sampleMeans, skewness, type CltSource } from '@/lib/stats/clt'
import { SOURCES, SOURCE_IDS, type SourceId } from '@/lib/stats/sources'

export const N_MIN = 2
export const N_MAX = 100_000
export const SAMPLE_MIN = 1
export const SAMPLE_MAX = 500
export const SEED_MAX = 4_294_967_295
export const DEFAULT_SEED = 12345
export const DEFAULT_FINITE_N = 1000
/** Most sample means one run holds (PROJECT.md 4.3.3: up to 10,000). */
export const MAX_MEANS = 10_000
/** Most bars in a histogram. */
export const BINS = 40
/** Points on the normal curve. */
export const CURVE_POINTS = 121

export type PopMode = 'infinite' | 'finite'

export interface Settings {
  source: SourceId
  popMode: PopMode
  /** Population size used when popMode is 'finite'; kept while 'infinite'. */
  N: number
  n: number
  replace: boolean
  seed: number
}

export interface CltState {
  settings: Settings
  /** Where samples come from: the distribution, or the stored finite population. */
  population: CltSource
  /** Every sample mean since the last reset, oldest first; at most MAX_MEANS. */
  means: number[]
  /** One sentence shown to the visitor after the tool changed or refused a value; null when there is none. */
  notice: string | null
}

export type SetAction = { [K in keyof Settings]: { type: 'set'; key: K; value: Settings[K] } }[keyof Settings]
export type CltAction = SetAction | { type: 'add'; k: number } | { type: 'reset' } | { type: 'reseed'; seed: number }

export const DEFAULT_SETTINGS: Settings = {
  source: 'exponential',
  popMode: 'infinite',
  N: DEFAULT_FINITE_N,
  n: 5,
  replace: false,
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

/** The first rule the settings break, as a message for the visitor; null when they are valid. */
export function checkSettings(s: Settings): string | null {
  if (!SOURCE_IDS.includes(s.source)) return 'Choose a source distribution.'
  if (s.popMode !== 'infinite' && s.popMode !== 'finite') return 'Choose a population size.'
  if (!isIntIn(s.N, N_MIN, N_MAX)) return `Population size must be a whole number from ${fmt(N_MIN)} to ${fmt(N_MAX)}.`
  if (!isIntIn(s.n, SAMPLE_MIN, SAMPLE_MAX)) {
    return `Sample size must be a whole number from ${fmt(SAMPLE_MIN)} to ${fmt(SAMPLE_MAX)}.`
  }
  if (isFiniteWithout(s) && s.n > s.N) {
    return `Without replacement the sample size can be at most the population size, ${fmt(s.N)}.`
  }
  if (typeof s.replace !== 'boolean') return 'Choose a sampling option.'
  if (!isIntIn(s.seed, 0, SEED_MAX)) return `Seed must be a whole number from 0 to ${fmt(SEED_MAX)}.`
  return null
}

export function createInitialState(overrides: Partial<Settings> = {}): CltState {
  const settings: Settings = { ...DEFAULT_SETTINGS, ...overrides }
  const message = checkSettings(settings)
  if (message !== null) throw new RangeError(message)
  return {
    settings,
    population: makeCltSource(settings.source, populationSize(settings), settings.seed),
    means: [],
    notice: null,
  }
}

/** Finite, without replacement and n = N: every sample is the whole population. */
export function isWholePopulation(state: CltState): boolean {
  const s = state.settings
  return isFiniteWithout(s) && s.n === s.N
}

function applySet(state: CltState, action: SetAction): CltState {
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
    next.source !== old.source ||
    populationSize(next) !== populationSize(old) ||
    (next.popMode === 'finite' && next.seed !== old.seed)
  return {
    settings: next,
    population: rebuild ? makeCltSource(next.source, populationSize(next), next.seed) : state.population,
    means: [],
    notice,
  }
}

export function cltReducer(state: CltState, action: CltAction): CltState {
  switch (action.type) {
    case 'set':
      return applySet(state, action)
    case 'reseed':
      return applySet(state, { type: 'set', key: 'seed', value: action.seed })
    case 'reset':
      if (state.means.length === 0 && state.notice === null) return state
      return { ...state, means: [], notice: null }
    case 'add': {
      const { k } = action
      const room = MAX_MEANS - state.means.length
      if (!(Number.isInteger(k) && k >= 1) || room <= 0) return state
      const { n, replace, seed } = state.settings
      const fresh = sampleMeans(state.population, n, replace, seed, state.means.length, Math.min(k, room))
      return { ...state, means: [...state.means, ...fresh] }
    }
    default:
      return state
  }
}

export interface Readouts {
  /** Sample means drawn since the last reset. */
  m: number
  /** m === MAX_MEANS: Add and Play do nothing until a reset. */
  full: boolean
  wholePopulation: boolean
  /** Every population value is the same (sigma = 0). */
  constant: boolean
  /** mu, sigma and gamma of the population (the distribution's, or the stored population's with divisor N). */
  popMean: number
  popSd: number
  popSkewness: number | null
  /** Mean of the m means; null when m = 0. */
  simMean: number | null
  /** SD of the mean: sigma / sqrt(n), with the finite population correction without replacement. */
  theorySd: number
  /** sigma / sqrt(n) when the population is finite and sampled without replacement (the correction ignored); else null. */
  sdWithoutFpc: number | null
  /** SD of the m means (divisor m - 1); null when m < 2. */
  simSd: number | null
  /** gamma / sqrt(n); null without replacement from a finite population, or when gamma is undefined. */
  theorySkewness: number | null
  /** Skewness of the m means; null when m < 3 or the means are all equal. */
  simSkewness: number | null
  /** Kolmogorov distance between the means and N(mu, theorySd^2); null when m = 0 or theorySd = 0. */
  ks: number | null
  /** ksCritical(m) when ks is not null. */
  ksLine: number | null
  ksBelowLine: boolean | null
}

export function readouts(state: CltState): Readouts {
  const { settings: s, population: p, means } = state
  const m = means.length
  const t = meanTheory(p, s.n, s.replace)
  const g = m >= 3 ? skewness(means) : Number.NaN
  const ks = m >= 1 && t.sd > 0 ? ksDistanceToNormal(means, t.mean, t.sd) : null
  const ksLine = ks === null ? null : ksCritical(m)
  return {
    m,
    full: m >= MAX_MEANS,
    wholePopulation: isWholePopulation(state),
    constant: p.sd === 0,
    popMean: p.mean,
    popSd: p.sd,
    popSkewness: Number.isFinite(p.skewness) ? p.skewness : null,
    simMean: m >= 1 ? mean(means) : null,
    theorySd: t.sd,
    sdWithoutFpc: isFiniteWithout(s) ? p.sd / Math.sqrt(s.n) : null,
    simSd: m >= 2 ? sd(means, 1) : null,
    theorySkewness: t.skewness,
    simSkewness: Number.isFinite(g) ? g : null,
    ks,
    ksLine,
    ksBelowLine: ks === null || ksLine === null ? null : ks <= ksLine,
  }
}

/** Bars for one panel. Heights are counts / (total * bar width), so the bars and the curve share one density scale. */
export interface Picture {
  edges: number[]
  counts: number[]
  /** Denominator of the heights: 1 for exact probabilities, N for a stored population, m for the sample means. */
  total: number
  /** What lies beyond the axis, in the units of total: probability, population values or sample means. Counted, not drawn. */
  outside: number
  /** True when the bars are exact probabilities (the distribution itself) rather than counted values. */
  exact: boolean
  /** The normal density N(mu, theorySd^2) on CURVE_POINTS points across the axis; null for the population and when theorySd = 0. */
  curve: { xs: number[]; ys: number[] } | null
}

/**
 * Bar edges for a panel, fixed for the settings: centre +- 4 spread, clipped to the support (a spread of 0 uses the
 * fallback instead). With a lattice step (Bernoulli: means are multiples of 1/n) the edges sit halfway between lattice
 * points and every bar holds the same number of them; otherwise BINS equal bars.
 */
export function axisEdges(
  centre: number,
  spread: number,
  support: readonly [number, number],
  step: number | null,
  fallback: number,
): number[] {
  const half = 4 * (spread > 0 ? spread : fallback)
  const lo = Math.max(support[0], centre - half)
  const hi = Math.max(lo, Math.min(support[1], centre + half))
  if (step === null) return equalWidthEdges(lo, hi, BINS)
  const kLo = Math.ceil(lo / step - 1e-9)
  const kHi = Math.max(kLo, Math.floor(hi / step + 1e-9))
  const points = kHi - kLo + 1
  const g = Math.ceil(points / BINS)
  const bars = Math.ceil(points / g)
  return Array.from({ length: bars + 1 }, (_, j) => (kLo - 0.5 + j * g) * step)
}

function countInside(values: ArrayLike<number>, edges: number[]): { counts: number[]; outside: number } {
  const lo = edges[0]
  const hi = edges[edges.length - 1]
  const inside: number[] = []
  for (let i = 0; i < values.length; i++) if (values[i] >= lo && values[i] <= hi) inside.push(values[i])
  return { counts: binCounts(inside, edges), outside: values.length - inside.length }
}

function rangeOf(values: ArrayLike<number>): [number, number] {
  let lo = Infinity
  let hi = -Infinity
  for (let i = 0; i < values.length; i++) {
    if (values[i] < lo) lo = values[i]
    if (values[i] > hi) hi = values[i]
  }
  return [lo, hi]
}

function supportOf(state: CltState): readonly [number, number] {
  const v = state.population.values
  return v === null ? SOURCES[state.settings.source].support : rangeOf(v)
}

/** The top panel: the distribution's exact probability per bar, or a histogram of the stored population. */
export function populationPicture(state: CltState): Picture {
  const { settings: s, population: p } = state
  const d = SOURCES[s.source]
  const edges = axisEdges(p.mean, p.sd, supportOf(state), d.discrete ? 1 : null, 0.5)
  if (p.values === null) {
    const counts = edges.slice(1).map((e, j) => d.cdf(e) - d.cdf(edges[j]))
    const inside = d.cdf(edges[edges.length - 1]) - d.cdf(edges[0])
    return { edges, counts, total: 1, outside: Math.max(0, 1 - inside), exact: true, curve: null }
  }
  const { counts, outside } = countInside(p.values, edges)
  return { edges, counts, total: p.N, outside, exact: false, curve: null }
}

/** The bottom panel: a histogram of the sample means with the normal curve the CLT predicts. */
export function meansPicture(state: CltState): Picture {
  const { settings: s, population: p, means } = state
  const t = meanTheory(p, s.n, s.replace)
  const fallback = p.sd > 0 ? p.sd / 4 : 0.5
  const edges = axisEdges(t.mean, t.sd, supportOf(state), SOURCES[s.source].discrete ? 1 / s.n : null, fallback)
  const { counts, outside } = countInside(means, edges)
  let curve: Picture['curve'] = null
  if (t.sd > 0) {
    const a = edges[0]
    const b = edges[edges.length - 1]
    const xs = Array.from({ length: CURVE_POINTS }, (_, i) => a + ((b - a) * i) / (CURVE_POINTS - 1))
    curve = { xs, ys: xs.map((x) => normalPdf(x, t.mean, t.sd)) }
  }
  return { edges, counts, total: means.length, outside, exact: false, curve }
}
