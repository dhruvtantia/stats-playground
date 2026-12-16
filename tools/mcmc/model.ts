// MCMC tool model (H4, decision D83). One random-walk Metropolis-Hastings chain on a two-dimensional target from
// lib/stats/mcmc: settings, a reducer, the readouts, and what the UI (H5) draws: the target's contours, the chain's
// points and recent trail, and the trace of each coordinate with its running mean.
// The chain lives in append-only buffers shared by the states of one run: points 0..n of a state never change after
// they are written, and step i always writes the same values (it depends only on the settings and point i - 1), so a
// repeated action (React Strict Mode) or an older state stays correct. Any change of setting starts new buffers.
import { snapToStep } from '@/lib/figures/curve'
import { sampleGrid, type Grid } from '@/lib/figures/contour'
import { START, TARGETS_2D, TARGET_2D_IDS, chainStep, type Target2DId } from '@/lib/stats/mcmc'

export const WIDTH_MIN = 0.05
export const WIDTH_MAX = 3
export const WIDTH_STEP = 0.05
export const MAX_STEPS = 10_000
export const SEED_MAX = 4_294_967_295
export const DEFAULT_SEED = 12345

export interface McmcSettings {
  target: Target2DId
  /** SD of each coordinate of the proposal's jump. */
  width: number
  seed: number
}

export const DEFAULTS: McmcSettings = { target: 'correlated', width: 1, seed: DEFAULT_SEED }

export interface McmcState {
  settings: McmcSettings
  /** Steps taken since the run started. */
  n: number
  /** Steps whose proposal was accepted. */
  accepted: number
  /** Points 0..n (0 is START) and the proposals of steps 1..n, each array of length MAX_STEPS + 1. */
  xs: Float64Array
  ys: Float64Array
  px: Float64Array
  py: Float64Array
  /** acc[i] = 1 when step i moved. */
  acc: Uint8Array
  /** Sums of x and y over points 0..n, and how many of them have x + y > 0. */
  sumX: number
  sumY: number
  upper: number
  notice: string | null
}

export type SetAction =
  | { type: 'set'; key: 'target'; value: Target2DId }
  | { type: 'set'; key: 'width'; value: number }
  | { type: 'set'; key: 'seed'; value: number }
export type McmcAction = SetAction | { type: 'add'; k: number } | { type: 'reset' } | { type: 'reseed'; seed: number }

function emptyRun(settings: McmcSettings): McmcState {
  const size = MAX_STEPS + 1
  const xs = new Float64Array(size)
  const ys = new Float64Array(size)
  xs[0] = START[0]
  ys[0] = START[1]
  return {
    settings,
    n: 0,
    accepted: 0,
    xs,
    ys,
    px: new Float64Array(size),
    py: new Float64Array(size),
    acc: new Uint8Array(size),
    sumX: START[0],
    sumY: START[1],
    upper: START[0] + START[1] > 0 ? 1 : 0,
    notice: null,
  }
}

export function createInitialState(): McmcState {
  return emptyRun({ ...DEFAULTS })
}

const validSeed = (v: number) => Number.isInteger(v) && v >= 0 && v <= SEED_MAX
const SEED_NOTICE = `Seed must be a whole number from 0 to ${SEED_MAX.toLocaleString('en-US')}.`

function extend(state: McmcState, k: number): McmcState {
  const { target, width, seed } = state.settings
  const t = TARGETS_2D[target]
  const { xs, ys, px, py, acc } = state
  let { accepted, sumX, sumY, upper } = state
  const end = state.n + k
  for (let i = state.n + 1; i <= end; i++) {
    const s = chainStep(t, width, seed, i, xs[i - 1], ys[i - 1])
    xs[i] = s.x
    ys[i] = s.y
    px[i] = s.px
    py[i] = s.py
    acc[i] = s.accepted ? 1 : 0
    if (s.accepted) accepted++
    sumX += s.x
    sumY += s.y
    if (s.x + s.y > 0) upper++
  }
  return { ...state, n: end, accepted, sumX, sumY, upper, notice: null }
}

export function mcmcReducer(state: McmcState, action: McmcAction): McmcState {
  const s = state.settings
  switch (action.type) {
    case 'set':
      switch (action.key) {
        case 'target':
          if (!TARGET_2D_IDS.includes(action.value)) throw new RangeError(`unknown target ${action.value}`)
          return action.value === s.target ? state : emptyRun({ ...s, target: action.value })
        case 'width': {
          if (!Number.isFinite(action.value)) return state
          const width = snapToStep(Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, action.value)), WIDTH_STEP)
          return width === s.width ? state : emptyRun({ ...s, width })
        }
        case 'seed':
          if (!validSeed(action.value)) return { ...state, notice: SEED_NOTICE }
          return action.value === s.seed ? state : emptyRun({ ...s, seed: action.value })
      }
      return state
    case 'reseed':
      if (!validSeed(action.seed)) return { ...state, notice: SEED_NOTICE }
      return emptyRun({ ...s, seed: action.seed })
    case 'add': {
      const room = MAX_STEPS - state.n
      if (!(Number.isInteger(action.k) && action.k >= 1) || room <= 0) return state
      return extend(state, Math.min(action.k, room))
    }
    case 'reset':
      return emptyRun({ ...s })
  }
}

export interface McmcReadouts {
  n: number
  accepted: number
  /** accepted / n; null before the first step. */
  acceptanceRate: number | null
  /** Averages over points 0..n, the start included. */
  meanX: number
  meanY: number
  /** The target's exact means. */
  targetMeanX: number
  targetMeanY: number
  /** Two peaks only: share of points 0..n with x + y > 0 (the upper right peak); null for the other targets. */
  upperShare: number | null
  /** n === MAX_STEPS: Add and Play do nothing until a reset. */
  full: boolean
}

export function readouts(state: McmcState): McmcReadouts {
  const t = TARGETS_2D[state.settings.target]
  const m = state.n + 1
  return {
    n: state.n,
    accepted: state.accepted,
    acceptanceRate: state.n === 0 ? null : state.accepted / state.n,
    meanX: state.sumX / m,
    meanY: state.sumY / m,
    targetMeanX: t.mean[0],
    targetMeanY: t.mean[1],
    upperShare: t.id === 'two-peaks' ? state.upper / m : null,
    full: state.n >= MAX_STEPS,
  }
}

export const GRID_POINTS = 101
/** Contours at the density's peak times exp(-r^2 / 2), r = 3, 2, 1: for a normal target, the ellipses holding
 * 98.9%, 86.5% and 39.3% of the probability. */
export const CONTOUR_R = [3, 2, 1] as const

export interface ContourPicture {
  grid: Grid
  /** Increasing. */
  levels: number[]
  /** The largest density on the grid. */
  peak: number
}

const contourCache = new Map<Target2DId, ContourPicture>()

/** The target's density on a 101 by 101 grid over its view, and the three contour levels. Cached per target. */
export function contourPicture(id: Target2DId): ContourPicture {
  const hit = contourCache.get(id)
  if (hit) return hit
  const t = TARGETS_2D[id]
  const grid = sampleGrid(t.density, t.xDomain, t.yDomain, GRID_POINTS, GRID_POINTS)
  let peak = 0
  for (const v of grid.values) if (v > peak) peak = v
  const picture = { grid, levels: CONTOUR_R.map((r) => peak * Math.exp((-r * r) / 2)), peak }
  contourCache.set(id, picture)
  return picture
}

export const MAX_DOTS = 2000
export const TRAIL = 25

export interface ChainPicture {
  /** Points 1..n, every stride-th one (stride = ceil(n / MAX_DOTS)), so at most MAX_DOTS. */
  dotXs: number[]
  dotYs: number[]
  /** The last TRAIL + 1 points (fewer early on), oldest first, ending at the current point. */
  trailXs: number[]
  trailYs: number[]
  current: readonly [number, number]
  /** The last step's proposal and whether it was accepted; null before the first step. */
  proposal: { x: number; y: number; accepted: boolean } | null
}

export function chainPicture(state: McmcState): ChainPicture {
  const { n, xs, ys } = state
  const stride = Math.max(1, Math.ceil(n / MAX_DOTS))
  const dotXs: number[] = []
  const dotYs: number[] = []
  for (let i = stride; i <= n; i += stride) {
    dotXs.push(xs[i])
    dotYs.push(ys[i])
  }
  const from = Math.max(0, n - TRAIL)
  return {
    dotXs,
    dotYs,
    trailXs: Array.from(xs.subarray(from, n + 1)),
    trailYs: Array.from(ys.subarray(from, n + 1)),
    current: [xs[n], ys[n]],
    proposal: n === 0 ? null : { x: state.px[n], y: state.py[n], accepted: state.acc[n] === 1 },
  }
}

export const TRACE_POINTS = 1000
const STEP_AXES = [100, 200, 500, 1000, 2000, 5000, 10000] as const

export interface TracePicture {
  /** The step axis runs from 0 to stepMax: the first of 100, 200, 500, 1,000, 2,000, 5,000, 10,000 at or above n. */
  stepMax: number
  /** Steps 0, stride, 2 stride, ... and n (stride = ceil(n / TRACE_POINTS)), with x, y and the running means there. */
  steps: number[]
  xs: number[]
  ys: number[]
  meanXs: number[]
  meanYs: number[]
}

export function tracePicture(state: McmcState): TracePicture {
  const { n, xs, ys } = state
  const stride = Math.max(1, Math.ceil(n / TRACE_POINTS))
  const out: TracePicture = { stepMax: STEP_AXES.find((a) => a >= n) ?? MAX_STEPS, steps: [], xs: [], ys: [], meanXs: [], meanYs: [] }
  let sx = 0
  let sy = 0
  for (let i = 0; i <= n; i++) {
    sx += xs[i]
    sy += ys[i]
    if (i % stride === 0 || i === n) {
      out.steps.push(i)
      out.xs.push(xs[i])
      out.ys.push(ys[i])
      out.meanXs.push(sx / (i + 1))
      out.meanYs.push(sy / (i + 1))
    }
  }
  return out
}
