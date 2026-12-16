// Power and sample size tool model (G4, decision D78). Pure: the UI (G5) dispatches actions and formats readouts.
import { niceCeil, snapToStep } from '@/lib/figures/curve'
import { tDist } from '@/lib/stats/distributions'
import {
  criticalT,
  noncentralTPdf,
  sampleSizeForPower,
  tTestDf,
  tTestNcp,
  tTestPower,
  type Alternative,
  type TTestDesign,
} from '@/lib/stats/power'

export const ALPHAS = [0.01, 0.05, 0.1] as const
export const TARGETS = [0.8, 0.9, 0.95] as const
export type AlphaLevel = (typeof ALPHAS)[number]
export type TargetPower = (typeof TARGETS)[number]

export const D_MIN = 0
export const D_MAX = 1.5
export const D_STEP = 0.01
export const N_MIN = 5
export const N_MAX = 200
/** sampleSizeForPower searches up to this n. */
export const N_SEARCH_MAX = 100000

export interface PowerToolSettings {
  design: TTestDesign
  alternative: Alternative
  alpha: AlphaLevel
  /** Standardised effect (Cohen's d), D_MIN to D_MAX in steps of D_STEP. */
  d: number
  /** Sample size (each group, for two samples), N_MIN to N_MAX. */
  n: number
  target: TargetPower
}

export interface PowerToolState {
  settings: PowerToolSettings
  notice: string | null
}

export type SetAction =
  | { type: 'set'; key: 'design'; value: TTestDesign }
  | { type: 'set'; key: 'alternative'; value: Alternative }
  | { type: 'set'; key: 'alpha'; value: AlphaLevel }
  | { type: 'set'; key: 'd'; value: number }
  | { type: 'set'; key: 'n'; value: number }
  | { type: 'set'; key: 'target'; value: TargetPower }

export type PowerToolAction = SetAction | { type: 'useNeeded' } | { type: 'reset' }

export const DEFAULTS: PowerToolSettings = { design: 'two-sample', alternative: 'two-sided', alpha: 0.05, d: 0.5, n: 20, target: 0.8 }

export function createInitialState(): PowerToolState {
  return { settings: { ...DEFAULTS }, notice: null }
}

const pct = (p: number) => `${Number((p * 100).toFixed(1))}%`
const fmt = (v: number) => v.toLocaleString('en-US')

/** Smallest n reaching the target power, searched up to N_SEARCH_MAX; null when none does. */
export function neededN(s: PowerToolSettings): number | null {
  return sampleSizeForPower({ design: s.design, alternative: s.alternative, alpha: s.alpha, d: s.d, power: s.target, nMax: N_SEARCH_MAX })
}

/** An accepted change: new settings, notice cleared. */
const changed = (settings: PowerToolSettings): PowerToolState => ({ settings, notice: null })

export function powerReducer(state: PowerToolState, action: PowerToolAction): PowerToolState {
  const s = state.settings
  switch (action.type) {
    case 'set': {
      switch (action.key) {
        case 'design':
          if (action.value !== 'one-sample' && action.value !== 'two-sample') throw new RangeError(`unknown design ${action.value}`)
          return action.value === s.design ? state : changed({ ...s, design: action.value })
        case 'alternative':
          if (action.value !== 'two-sided' && action.value !== 'greater') throw new RangeError(`unknown alternative ${action.value}`)
          return action.value === s.alternative ? state : changed({ ...s, alternative: action.value })
        case 'alpha':
          if (!ALPHAS.includes(action.value)) throw new RangeError(`alpha must be one of ${ALPHAS.join(', ')}, got ${action.value}`)
          return action.value === s.alpha ? state : changed({ ...s, alpha: action.value })
        case 'target':
          if (!TARGETS.includes(action.value)) throw new RangeError(`target must be one of ${TARGETS.join(', ')}, got ${action.value}`)
          return action.value === s.target ? state : changed({ ...s, target: action.value })
        case 'd': {
          if (!Number.isFinite(action.value)) return state
          const d = snapToStep(Math.min(D_MAX, Math.max(D_MIN, action.value)), D_STEP)
          return d === s.d ? state : changed({ ...s, d })
        }
        case 'n': {
          if (!Number.isInteger(action.value) || action.value < N_MIN || action.value > N_MAX) {
            return { ...state, notice: `Sample size must be a whole number from ${N_MIN} to ${N_MAX}.` }
          }
          return action.value === s.n ? state : changed({ ...s, n: action.value })
        }
      }
      return state
    }
    case 'useNeeded': {
      const need = neededN(s)
      if (need === null) {
        return { ...state, notice: `No sample size up to ${fmt(N_SEARCH_MAX)} reaches ${pct(s.target)} power at this effect size.` }
      }
      if (need > N_MAX) {
        return { ...state, notice: `${fmt(need)} are needed for ${pct(s.target)} power, more than this tool's largest sample, ${N_MAX}.` }
      }
      if (need < N_MIN) {
        return { settings: { ...s, n: N_MIN }, notice: `Only ${need} are needed for ${pct(s.target)} power; the tool starts at ${N_MIN}.` }
      }
      return need === s.n ? { ...state, notice: null } : changed({ ...s, n: need })
    }
    case 'reset':
      return createInitialState()
  }
}

export interface PowerReadouts {
  power: number
  /** 1 - power: the chance of missing a real effect of size d. */
  beta: number
  alpha: number
  df: number
  ncp: number
  crit: number
  needed: number | null
}

export function powerReadouts(s: PowerToolSettings): PowerReadouts {
  const power = tTestPower(s)
  return {
    power,
    beta: 1 - power,
    alpha: s.alpha,
    df: tTestDf(s.design, s.n),
    ncp: tTestNcp(s.design, s.d, s.n),
    crit: criticalT(s.design, s.alternative, s.alpha, s.n),
    needed: neededN(s),
  }
}

export const STAT_POINTS = 201
const X_LOW = -6
const X_HIGHS = [6, 8, 10, 15, 20, 25, 30] as const

export interface Region {
  from: number
  to: number
}

export interface StatisticPicture {
  domain: readonly [number, number]
  xs: number[]
  /** Density of T when H0 is true (central t) and when the effect is d (noncentral t). */
  nullYs: number[]
  altYs: number[]
  yMax: number
  crit: number
  /** Areas: alpha under the null curve, power and beta under the alternative curve. */
  alpha: Region[]
  power: Region[]
  beta: Region[]
}

export function statisticPicture(s: PowerToolSettings): StatisticPicture {
  const df = tTestDf(s.design, s.n)
  const ncp = tTestNcp(s.design, s.d, s.n)
  const crit = criticalT(s.design, s.alternative, s.alpha, s.n)
  const need = Math.max(ncp + 4, crit + 1)
  const hi = X_HIGHS.find((h) => h >= need) ?? X_HIGHS[X_HIGHS.length - 1]
  const xs = Array.from({ length: STAT_POINTS }, (_, i) => X_LOW + ((hi - X_LOW) * i) / (STAT_POINTS - 1))
  const central = tDist(df)
  const nullYs = xs.map((x) => central.pdf(x))
  const altYs = xs.map((x) => noncentralTPdf(x, df, ncp))
  const yMax = niceCeil(1.1 * Math.max(...nullYs, ...altYs))
  const twoSided = s.alternative === 'two-sided'
  const right: Region = { from: crit, to: hi }
  const left: Region = { from: X_LOW, to: -crit }
  return {
    domain: [X_LOW, hi],
    xs,
    nullYs,
    altYs,
    yMax,
    crit,
    alpha: twoSided ? [left, right] : [right],
    power: twoSided ? [left, right] : [right],
    beta: [{ from: twoSided ? -crit : X_LOW, to: crit }],
  }
}

const N_AXES = [50, 100, 200, 500, 1000, 2000] as const
export const CURVE_N_POINTS = 100

export interface PowerCurve {
  /** The n axis runs from 2 to nAxisMax. */
  nAxisMax: number
  ns: number[]
  powers: number[]
  current: { n: number; power: number }
  /** Null when no n up to N_SEARCH_MAX reaches the target. */
  needed: { n: number; power: number } | null
  /** True when the needed n lies beyond the axis. */
  neededOffAxis: boolean
}

export function powerCurve(s: PowerToolSettings): PowerCurve {
  const needed = neededN(s)
  const reach = 1.25 * Math.max(s.n, needed ?? 0)
  const nAxisMax = N_AXES.find((m) => m >= reach) ?? N_AXES[N_AXES.length - 1]
  const ns: number[] = []
  for (let k = 0; k < CURVE_N_POINTS; k++) {
    const n = Math.round(2 + (k * (nAxisMax - 2)) / (CURVE_N_POINTS - 1))
    if (ns[ns.length - 1] !== n) ns.push(n)
  }
  const at = (n: number) => tTestPower({ ...s, n })
  return {
    nAxisMax,
    ns,
    powers: ns.map(at),
    current: { n: s.n, power: at(s.n) },
    needed: needed === null ? null : { n: needed, power: at(needed) },
    neededOffAxis: needed !== null && needed > nAxisMax,
  }
}
