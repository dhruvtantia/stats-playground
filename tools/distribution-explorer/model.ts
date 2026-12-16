// Distribution explorer model (G1, decision D75). Pure: the UI (G2) only dispatches actions and formats readouts.
import {
  betaDist,
  binomialDist,
  cauchyDist,
  chiSquareDist,
  exponentialDist,
  fDist,
  gammaDist,
  lognormalDist,
  normalDist,
  poissonDist,
  tDist,
  type Distribution,
} from '@/lib/stats/distributions'
import { niceCeil, snapToStep, stepDecimals } from '@/lib/figures/curve'

export type FamilyId =
  | 'normal'
  | 't'
  | 'chiSquare'
  | 'f'
  | 'gamma'
  | 'exponential'
  | 'beta'
  | 'lognormal'
  | 'cauchy'
  | 'binomial'
  | 'poisson'

/** Display order. */
export const FAMILY_IDS: readonly FamilyId[] = [
  'normal',
  't',
  'chiSquare',
  'f',
  'gamma',
  'exponential',
  'beta',
  'lognormal',
  'cauchy',
  'binomial',
  'poisson',
]

export interface ParamSpec {
  /** Slider label, e.g. 'Mean μ'. */
  label: string
  min: number
  max: number
  step: number
  default: number
}

export interface FamilySpec {
  id: FamilyId
  label: string
  discrete: boolean
  params: readonly ParamSpec[]
  /** The fixed x axis for this family. */
  domain: readonly [number, number]
  /** Interval ends snap to multiples of this. */
  xStep: number
  make: (p: readonly number[]) => Distribution
}

const P = (label: string, min: number, max: number, step: number, def: number): ParamSpec => ({ label, min, max, step, default: def })

export const FAMILIES: Record<FamilyId, FamilySpec> = {
  normal: { id: 'normal', label: 'Normal', discrete: false, params: [P('Mean μ', -3, 3, 0.1, 0), P('Standard deviation σ', 0.3, 3, 0.1, 1)], domain: [-8, 8], xStep: 0.01, make: (p) => normalDist(p[0], p[1]) },
  t: { id: 't', label: 'Student t', discrete: false, params: [P('Degrees of freedom ν', 1, 30, 1, 5)], domain: [-6, 6], xStep: 0.01, make: (p) => tDist(p[0]) },
  chiSquare: { id: 'chiSquare', label: 'Chi-square', discrete: false, params: [P('Degrees of freedom k', 1, 30, 1, 4)], domain: [0, 50], xStep: 0.1, make: (p) => chiSquareDist(p[0]) },
  f: { id: 'f', label: 'F', discrete: false, params: [P('Numerator degrees of freedom d₁', 1, 30, 1, 5), P('Denominator degrees of freedom d₂', 1, 30, 1, 10)], domain: [0, 6], xStep: 0.01, make: (p) => fDist(p[0], p[1]) },
  gamma: { id: 'gamma', label: 'Gamma', discrete: false, params: [P('Shape k', 0.5, 10, 0.1, 2), P('Scale θ', 0.2, 3, 0.1, 1)], domain: [0, 20], xStep: 0.01, make: (p) => gammaDist(p[0], p[1]) },
  exponential: { id: 'exponential', label: 'Exponential', discrete: false, params: [P('Rate λ', 0.2, 3, 0.1, 1)], domain: [0, 10], xStep: 0.01, make: (p) => exponentialDist(p[0]) },
  beta: { id: 'beta', label: 'Beta', discrete: false, params: [P('Shape a', 0.5, 10, 0.1, 2), P('Shape b', 0.5, 10, 0.1, 5)], domain: [0, 1], xStep: 0.001, make: (p) => betaDist(p[0], p[1]) },
  lognormal: { id: 'lognormal', label: 'Lognormal', discrete: false, params: [P('Mean of the log μ', -1, 1, 0.1, 0), P('SD of the log σ', 0.2, 1.5, 0.05, 0.5)], domain: [0, 10], xStep: 0.01, make: (p) => lognormalDist(p[0], p[1]) },
  cauchy: { id: 'cauchy', label: 'Cauchy', discrete: false, params: [P('Location x₀', -3, 3, 0.1, 0), P('Scale γ', 0.3, 3, 0.1, 1)], domain: [-10, 10], xStep: 0.01, make: (p) => cauchyDist(p[0], p[1]) },
  binomial: { id: 'binomial', label: 'Binomial', discrete: true, params: [P('Trials n', 1, 60, 1, 20), P('Success probability p', 0.01, 0.99, 0.01, 0.3)], domain: [0, 60], xStep: 1, make: (p) => binomialDist(p[0], p[1]) },
  poisson: { id: 'poisson', label: 'Poisson', discrete: true, params: [P('Mean λ', 0.5, 30, 0.5, 4)], domain: [0, 50], xStep: 1, make: (p) => poissonDist(p[0]) },
}

export type RegionKind = 'below' | 'between' | 'above'

export interface ExplorerState {
  family: FamilyId
  /** Parameter values for every family; switching back to a family restores its values. */
  params: Record<FamilyId, readonly number[]>
  /** below: X <= b. between: a <= X <= b. above: X >= a. */
  region: RegionKind
  /** Left end; always a <= b. */
  a: number
  /** Right end. */
  b: number
  notice: string | null
}

export type ExplorerAction =
  | { type: 'family'; family: FamilyId }
  | { type: 'param'; index: number; value: number }
  | { type: 'region'; region: RegionKind }
  | { type: 'endpoint'; which: 'a' | 'b'; value: number }
  | { type: 'central'; level: number }
  | { type: 'reset' }

/** The distribution with the current family's current parameters. */
export function currentDistribution(state: ExplorerState): Distribution {
  return FAMILIES[state.family].make(state.params[state.family])
}

/** x as the readouts print it: the decimals of the family's xStep. */
export function formatX(family: FamilyId, x: number): string {
  return x.toFixed(stepDecimals(FAMILIES[family].xStep))
}

function snapX(family: FamilyId, x: number): number {
  const spec = FAMILIES[family]
  return Math.min(spec.domain[1], Math.max(spec.domain[0], snapToStep(x, spec.xStep)))
}

/** a and b for the central `level` of the distribution, snapped and clamped to the axis; notice when clamped. */
function centralEnds(family: FamilyId, params: readonly number[], level: number): { a: number; b: number; notice: string | null } {
  const spec = FAMILIES[family]
  const d = spec.make(params)
  const qa = d.quantile((1 - level) / 2)
  const qb = d.quantile((1 + level) / 2)
  const a = snapX(family, qa)
  const b = snapX(family, qb)
  const clamped = qa < spec.domain[0] || qb > spec.domain[1]
  const pct = `${Number((level * 100).toFixed(1))}%`
  const notice = clamped
    ? `The central ${pct} runs from ${formatX(family, qa)} to ${formatX(family, qb)}, past the edge of the axis, so the shaded interval stops at the edge.`
    : null
  return { a, b, notice }
}

export function createInitialState(): ExplorerState {
  const params = {} as Record<FamilyId, readonly number[]>
  for (const id of FAMILY_IDS) params[id] = FAMILIES[id].params.map((p) => p.default)
  const { a, b } = centralEnds('normal', params.normal, 0.95)
  return { family: 'normal', params, region: 'between', a, b, notice: null }
}

export function explorerReducer(state: ExplorerState, action: ExplorerAction): ExplorerState {
  switch (action.type) {
    case 'family': {
      if (!Object.hasOwn(FAMILIES, action.family)) throw new RangeError(`unknown family ${action.family}`)
      if (action.family === state.family) return state
      const { a, b, notice } = centralEnds(action.family, state.params[action.family], 0.95)
      return { ...state, family: action.family, region: 'between', a, b, notice }
    }
    case 'param': {
      const specs = FAMILIES[state.family].params
      if (!Number.isInteger(action.index) || action.index < 0 || action.index >= specs.length) {
        throw new RangeError(`param index must be an integer from 0 to ${specs.length - 1}, got ${action.index}`)
      }
      if (!Number.isFinite(action.value)) return state
      const s = specs[action.index]
      const v = snapToStep(Math.min(s.max, Math.max(s.min, action.value)), s.step, s.min)
      const cur = state.params[state.family]
      if (cur[action.index] === v) return state
      const next = cur.slice()
      next[action.index] = v
      return { ...state, params: { ...state.params, [state.family]: next }, notice: null }
    }
    case 'region': {
      if (action.region !== 'below' && action.region !== 'between' && action.region !== 'above') {
        throw new RangeError(`unknown region ${action.region}`)
      }
      return action.region === state.region ? state : { ...state, region: action.region, notice: null }
    }
    case 'endpoint': {
      if (!Number.isFinite(action.value)) return state
      const x = snapX(state.family, action.value)
      if (action.which === 'a') {
        if (x === state.a && x <= state.b) return state
        return { ...state, a: x, b: Math.max(state.b, x), notice: null }
      }
      if (x === state.b && x >= state.a) return state
      return { ...state, b: x, a: Math.min(state.a, x), notice: null }
    }
    case 'central': {
      if (!(action.level > 0 && action.level < 1)) throw new RangeError(`level must be in (0, 1), got ${action.level}`)
      const { a, b, notice } = centralEnds(state.family, state.params[state.family], action.level)
      return { ...state, region: 'between', a, b, notice }
    }
    case 'reset':
      return createInitialState()
  }
}

/** NaN: 'undefined'; Infinity: 'infinite'; else v.toFixed(decimals). */
export function momentText(v: number, decimals = 3): string {
  if (Number.isNaN(v)) return 'undefined'
  if (v === Infinity) return 'infinite'
  return v.toFixed(decimals)
}

export interface ExplorerReadouts {
  /** Probability of the shaded region. */
  probability: number
  /** The event, e.g. 'P(-1.96 ≤ X ≤ 1.96)'. */
  event: string
  /** P(X <= a) and P(X <= b). */
  cdfA: number
  cdfB: number
  median: number
  /** The central 95%: quantiles 0.025 and 0.975. */
  q025: number
  q975: number
  mean: number
  variance: number
  /** sqrt(variance): Infinity or NaN when the variance is. */
  sd: number
  /** Probability beyond the two ends of the axis. */
  outside: number
}

export function readouts(state: ExplorerState): ExplorerReadouts {
  const spec = FAMILIES[state.family]
  const d = spec.make(state.params[state.family])
  const { a, b, region } = state
  const before = (x: number) => (spec.discrete ? d.cdf(x - 1) : d.cdf(x)) // P(X < x)
  const raw = region === 'below' ? d.cdf(b) : region === 'above' ? 1 - before(a) : d.cdf(b) - before(a)
  const fa = formatX(state.family, a)
  const fb = formatX(state.family, b)
  const event = region === 'below' ? `P(X ≤ ${fb})` : region === 'above' ? `P(X ≥ ${fa})` : `P(${fa} ≤ X ≤ ${fb})`
  const [d0, d1] = spec.domain
  return {
    probability: Math.min(1, Math.max(0, raw)),
    event,
    cdfA: d.cdf(a),
    cdfB: d.cdf(b),
    median: d.quantile(0.5),
    q025: d.quantile(0.025),
    q975: d.quantile(0.975),
    mean: d.mean,
    variance: d.variance,
    sd: Math.sqrt(d.variance),
    outside: Math.max(0, before(d0)) + Math.max(0, 1 - d.cdf(d1)),
  }
}

export const CURVE_POINTS = 401

export interface CurvePicture {
  kind: 'line' | 'stems'
  xs: number[]
  /** Density or mass at each x; capped at 2 * yMax so the line leaves the top of the plot. */
  ys: number[]
  /** Top of the y axis: niceCeil(1.1 * peak). */
  yMax: number
  /** True when the density rises above yMax somewhere on the axis. */
  clipped: boolean
  domain: readonly [number, number]
  /** x range of the shaded region, clamped to the axis. */
  shade: { from: number; to: number }
}

export function curvePicture(state: ExplorerState): CurvePicture {
  const spec = FAMILIES[state.family]
  const d = spec.make(state.params[state.family])
  const [d0, d1] = spec.domain
  const shade =
    state.region === 'below' ? { from: d0, to: state.b } : state.region === 'above' ? { from: state.a, to: d1 } : { from: state.a, to: state.b }
  if (spec.discrete) {
    const hiK = Math.min(d1, d.support[1])
    const xs: number[] = []
    for (let k = Math.max(d0, d.support[0]); k <= hiK; k++) xs.push(k)
    const ys = xs.map((k) => d.pdf(k))
    const yMax = niceCeil(1.1 * Math.max(...ys))
    return { kind: 'stems', xs, ys, yMax, clipped: false, domain: spec.domain, shade }
  }
  const xs = Array.from({ length: CURVE_POINTS }, (_, i) => d0 + ((d1 - d0) * i) / (CURVE_POINTS - 1))
  const raw = xs.map((x) => d.pdf(x))
  let peak = 0
  let peakAll = 0
  xs.forEach((x, i) => {
    const y = raw[i]
    if (!Number.isFinite(y)) return
    if (y > peakAll) peakAll = y
    const c = d.cdf(x)
    if (c >= 0.005 && c <= 0.995 && y > peak) peak = y
  })
  const yMax = niceCeil(1.1 * (peak > 0 ? peak : peakAll))
  const clipped = raw.some((y) => y > yMax)
  const ys = raw.map((y) => Math.min(y, 2 * yMax))
  return { kind: 'line', xs, ys, yMax, clipped, domain: spec.domain, shade }
}
