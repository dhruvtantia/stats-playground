// Gradient descent tool model (I1, decision D89). Three optimisers race from the same start on one loss surface from
// lib/stats/optimise: settings (surface, learning rate), a reducer that only moves the step being shown, the
// readouts, and what the UI (I2) draws: the surface's contours, each optimiser's path, and the loss against the step.
// Every run is deterministic, so the three paths are computed once per surface and rate (cached) and the state is
// only the settings and the step n being shown.
import { sampleGrid, type Grid } from '@/lib/figures/contour'
import { OPTIMISER_IDS, SURFACES, SURFACE_IDS, optimise, type OptimiserId, type Path, type SurfaceId } from '@/lib/stats/optimise'

/** The learning rates offered: 1, 2 and 5 times the powers of ten from 0.0001 to 1. */
export const RATES = [0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1] as const
/** Each surface opens on a rate at which the race is worth watching. */
export const DEFAULT_RATE: Readonly<Record<SurfaceId, number>> = { bowl: 0.1, rosenbrock: 0.002, saddle: 0.05 }
export const MAX_STEPS = 2000
/** An optimiser has reached the minimum once it is within this distance of it. */
export const NEAR = 0.01

export interface GdSettings {
  surface: SurfaceId
  rate: number
}

export const DEFAULTS: GdSettings = { surface: 'bowl', rate: DEFAULT_RATE.bowl }

export interface GdState {
  settings: GdSettings
  /** The step being shown, 0 to MAX_STEPS. */
  n: number
}

export type SetAction = { type: 'set'; key: 'surface'; value: SurfaceId } | { type: 'set'; key: 'rate'; value: number }
export type GdAction = SetAction | { type: 'add'; k: number } | { type: 'reset' }

export function createInitialState(): GdState {
  return { settings: { ...DEFAULTS }, n: 0 }
}

export function gdReducer(state: GdState, action: GdAction): GdState {
  const s = state.settings
  switch (action.type) {
    case 'set':
      if (action.key === 'surface') {
        if (!SURFACE_IDS.includes(action.value)) throw new RangeError(`unknown surface ${action.value}`)
        return action.value === s.surface ? state : { settings: { surface: action.value, rate: DEFAULT_RATE[action.value] }, n: 0 }
      }
      if (!(RATES as readonly number[]).includes(action.value) || action.value === s.rate) return state
      return { settings: { ...s, rate: action.value }, n: 0 }
    case 'add': {
      if (!(Number.isInteger(action.k) && action.k >= 1) || state.n >= MAX_STEPS) return state
      return { ...state, n: Math.min(MAX_STEPS, state.n + action.k) }
    }
    case 'reset':
      return state.n === 0 ? state : { ...state, n: 0 }
  }
}

const runCache = new Map<string, Readonly<Record<OptimiserId, Path>>>()

/** The three paths for a surface and rate, MAX_STEPS steps each (fewer when one diverges). Cached. */
export function runs(surface: SurfaceId, rate: number): Readonly<Record<OptimiserId, Path>> {
  const key = `${surface}|${rate}`
  const hit = runCache.get(key)
  if (hit) return hit
  const out = {} as Record<OptimiserId, Path>
  for (const id of OPTIMISER_IDS) out[id] = optimise(SURFACES[surface], id, rate, MAX_STEPS)
  runCache.set(key, out)
  return out
}

export interface OptimiserReadout {
  id: OptimiserId
  /** The step this optimiser is shown at: n, or its divergence step if that came first. */
  step: number
  loss: number
  /** loss - the surface's minimum loss. */
  gap: number
  /** Distance from the minimum. */
  distance: number
  /** The step at which it diverged, once n has reached it; else null. */
  divergedAt: number | null
  /** The first step, up to n, within NEAR of the minimum; else null. */
  reachedAt: number | null
}

export interface GdReadouts {
  n: number
  optimisers: OptimiserReadout[]
  /** n === MAX_STEPS: Add and Play do nothing until a reset. */
  full: boolean
}

export function readouts(state: GdState): GdReadouts {
  const { surface, rate } = state.settings
  const sf = SURFACES[surface]
  const r = runs(surface, rate)
  const [mx, my] = sf.minimum
  const optimisers = OPTIMISER_IDS.map((id): OptimiserReadout => {
    const p = r[id]
    const step = Math.min(state.n, p.steps)
    let reachedAt: number | null = null
    for (let k = 0; k <= step; k++)
      if (Math.hypot(p.xs[k] - mx, p.ys[k] - my) < NEAR) {
        reachedAt = k
        break
      }
    return {
      id,
      step,
      loss: p.losses[step],
      gap: p.losses[step] - sf.minLoss,
      distance: Math.hypot(p.xs[step] - mx, p.ys[step] - my),
      divergedAt: p.divergedAt !== null && p.divergedAt <= state.n ? p.divergedAt : null,
      reachedAt,
    }
  })
  return { n: state.n, optimisers, full: state.n >= MAX_STEPS }
}

export const GRID_POINTS = 101
/** Contours at the minimum loss plus these gaps (those below the largest loss on the grid). */
export const CONTOUR_GAPS = [0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30, 100, 300, 1000] as const

export interface ContourPicture {
  grid: Grid
  /** Increasing. */
  levels: number[]
}

const contourCache = new Map<SurfaceId, ContourPicture>()

/** The loss on a 101 by 101 grid over the surface's view, and its contour levels. Cached per surface. */
export function contourPicture(id: SurfaceId): ContourPicture {
  const hit = contourCache.get(id)
  if (hit) return hit
  const sf = SURFACES[id]
  const grid = sampleGrid(sf.loss, sf.xDomain, sf.yDomain, GRID_POINTS, GRID_POINTS)
  let max = -Infinity
  for (const v of grid.values) if (v > max) max = v
  const picture = { grid, levels: CONTOUR_GAPS.map((g) => sf.minLoss + g).filter((v) => v < max) }
  contourCache.set(id, picture)
  return picture
}

export interface PathPicture {
  id: OptimiserId
  /** Points 0..step, each coordinate clamped to the view widened by its own width on each side. */
  xs: number[]
  ys: number[]
  /** The last point, clamped the same way. */
  current: readonly [number, number]
}

/** Each optimiser's path up to the step being shown, for drawing over the contours. */
export function pathPictures(state: GdState): PathPicture[] {
  const { surface, rate } = state.settings
  const sf = SURFACES[surface]
  const r = runs(surface, rate)
  const [x0, x1] = sf.xDomain
  const [y0, y1] = sf.yDomain
  const cx = (v: number) => Math.min(x1 + (x1 - x0), Math.max(x0 - (x1 - x0), Number.isNaN(v) ? x1 : v))
  const cy = (v: number) => Math.min(y1 + (y1 - y0), Math.max(y0 - (y1 - y0), Number.isNaN(v) ? y1 : v))
  return OPTIMISER_IDS.map((id) => {
    const p = r[id]
    const step = Math.min(state.n, p.steps)
    const xs = Array.from(p.xs.subarray(0, step + 1), cx)
    const ys = Array.from(p.ys.subarray(0, step + 1), cy)
    return { id, xs, ys, current: [xs[step], ys[step]] }
  })
}

/** The loss chart's floor: gaps below 10^LOG_FLOOR are drawn on it. */
export const LOG_FLOOR = -8
const STEP_AXES = [10, 20, 50, 100, 200, 500, 1000, 2000] as const

export interface LossPicture {
  /** The step axis runs from 0 to stepMax: the first of 10, 20, 50, ..., 2,000 at or above n. */
  stepMax: number
  /** y axis: log10 of (loss - minimum loss), from LOG_FLOOR to logTop. */
  logTop: number
  curves: { id: OptimiserId; steps: number[]; logGaps: number[] }[]
}

/** log10(loss - minimum) at steps 0..step for each optimiser, floored at LOG_FLOOR and capped at logTop + 1. */
export function lossPicture(state: GdState): LossPicture {
  const { surface, rate } = state.settings
  const sf = SURFACES[surface]
  const r = runs(surface, rate)
  const logTop = Math.ceil(Math.log10(sf.loss(sf.start[0], sf.start[1]) - sf.minLoss))
  const curves = OPTIMISER_IDS.map((id) => {
    const p = r[id]
    const step = Math.min(state.n, p.steps)
    const steps: number[] = []
    const logGaps: number[] = []
    for (let k = 0; k <= step; k++) {
      const gap = p.losses[k] - sf.minLoss
      steps.push(k)
      logGaps.push(Number.isFinite(gap) ? Math.min(logTop + 1, Math.max(LOG_FLOOR, Math.log10(Math.max(gap, 0)))) : logTop + 1)
    }
    return { id, steps, logGaps }
  })
  return { stepMax: STEP_AXES.find((a) => a >= state.n) ?? MAX_STEPS, logTop, curves }
}
