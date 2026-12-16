// Monte Carlo tool model (H1, decision D82). Hit-or-miss estimates of pi and of the area under a curve: darts land
// uniformly in a box around the curve, and the share under the curve times the box area estimates the area.
// Dart i of a run uses its own generator createRng(intervalSeed(seed, i)) (D47), so a run is the same however it is
// batched, and the reducer stays pure. Pure: the UI (H2) dispatches actions and draws the pictures.
import { normalCdf, normalPdf, normalQuantile } from '@/lib/stats/distributions'
import { createRng } from '@/lib/stats/rng'
import { intervalSeed } from '@/lib/stats/simulate-ci'

export type TargetId = 'pi' | 'parabola' | 'sine' | 'bell'
export const TARGET_IDS: readonly TargetId[] = ['pi', 'parabola', 'sine', 'bell']

export interface Target {
  id: TargetId
  /** The curve y = f(x) whose area is estimated; for pi, the quarter circle y = sqrt(1 - x^2). */
  f: (x: number) => number
  /** The box the darts land in: x from xDomain[0] to xDomain[1], y from 0 to height. f stays inside it. */
  xDomain: readonly [number, number]
  height: number
  /** The quantity estimated is factor times the area under f: 4 for pi (a quarter circle), 1 otherwise. */
  factor: number
  /** Its exact value. */
  truth: number
}

export const TARGETS: Readonly<Record<TargetId, Target>> = {
  pi: { id: 'pi', f: (x) => Math.sqrt(Math.max(0, 1 - x * x)), xDomain: [0, 1], height: 1, factor: 4, truth: Math.PI },
  parabola: { id: 'parabola', f: (x) => x * x, xDomain: [0, 1], height: 1, factor: 1, truth: 1 / 3 },
  sine: { id: 'sine', f: (x) => Math.sin(Math.PI * x), xDomain: [0, 1], height: 1, factor: 1, truth: 2 / Math.PI },
  bell: { id: 'bell', f: (x) => normalPdf(x), xDomain: [-3, 3], height: 0.4, factor: 1, truth: normalCdf(3) - normalCdf(-3) },
}

/** Area of the box the darts land in. */
export function boxArea(t: Target): number {
  return (t.xDomain[1] - t.xDomain[0]) * t.height
}

/** Chance that one dart lands on or under the curve: the area under f divided by the box area. */
export function hitProbability(t: Target): number {
  return t.truth / (t.factor * boxArea(t))
}

function checkCount(name: string, n: number): void {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`${name} must be an integer >= 1, got ${n}`)
}

/** The estimate after n darts with this many hits: factor x box area x hits / n. */
export function estimateOf(t: Target, hits: number, n: number): number {
  checkCount('n', n)
  if (!Number.isInteger(hits) || hits < 0 || hits > n) throw new RangeError(`hits must be an integer from 0 to n, got ${hits}`)
  return (t.factor * boxArea(t) * hits) / n
}

/** Standard error of the estimate after n darts: factor x box area x sqrt(p (1 - p) / n), p the hit probability. */
export function standardError(t: Target, n: number): number {
  checkCount('n', n)
  const p = hitProbability(t)
  return t.factor * boxArea(t) * Math.sqrt((p * (1 - p)) / n)
}

/** z for a central 95% band: the estimate lies within Z95 standard errors of the truth in about 95% of runs. */
export const Z95 = normalQuantile(0.975)

export interface Dart {
  x: number
  y: number
  hit: boolean
}

/** Dart i (0-based) of the run with this seed: uniform in the box, a hit when y <= f(x). */
export function dartAt(t: Target, seed: number, i: number): Dart {
  const rng = createRng(intervalSeed(seed, i))
  const x = t.xDomain[0] + (t.xDomain[1] - t.xDomain[0]) * rng.next()
  const y = t.height * rng.next()
  return { x, y, hit: y <= t.f(x) }
}

export const MAX_DARTS = 100_000
/** The board shows the first BOARD_MAX darts; the estimate uses every dart. */
export const BOARD_MAX = 20_000
export const SEED_MAX = 4_294_967_295
export const DEFAULT_SEED = 12345

/** Dart counts at which the running estimate is recorded: round(10^(k/20)), k = 0..100, repeats dropped (1 to 100,000). */
export const CHECKPOINTS: readonly number[] = (() => {
  const out: number[] = []
  for (let k = 0; k <= 100; k++) {
    const n = Math.round(10 ** (k / 20))
    if (out[out.length - 1] !== n) out.push(n)
  }
  return out
})()

/** Darts added by one Play step: 1 below 100 darts, then a tenth of the current power of ten, so every decade of the
 * log axis takes the same 90 steps. */
export function playBatch(n: number): number {
  let b = 1
  while (b * 100 <= n) b *= 10
  return b
}

export interface McSettings {
  target: TargetId
  seed: number
}

export interface McState {
  settings: McSettings
  /** Darts thrown since the run started. */
  n: number
  hits: number
  /** The first min(n, BOARD_MAX) darts: positions, and 1 for a hit or 0 for a miss. Each array has length BOARD_MAX. */
  xs: Float64Array
  ys: Float64Array
  hit: Uint8Array
  /** checkpointHits[k] = hits among the first CHECKPOINTS[k] darts, for every checkpoint reached. */
  checkpointHits: number[]
  /** One sentence after a refused value; null when there is none. */
  notice: string | null
}

export type SetAction = { type: 'set'; key: 'target'; value: TargetId } | { type: 'set'; key: 'seed'; value: number }
export type McAction = SetAction | { type: 'add'; k: number } | { type: 'play'; steps: number } | { type: 'reset' } | { type: 'reseed'; seed: number }

export const DEFAULTS: McSettings = { target: 'pi', seed: DEFAULT_SEED }

function emptyRun(settings: McSettings): McState {
  return {
    settings,
    n: 0,
    hits: 0,
    xs: new Float64Array(BOARD_MAX),
    ys: new Float64Array(BOARD_MAX),
    hit: new Uint8Array(BOARD_MAX),
    checkpointHits: [],
    notice: null,
  }
}

export function createInitialState(): McState {
  return emptyRun({ ...DEFAULTS })
}

const validSeed = (v: number) => Number.isInteger(v) && v >= 0 && v <= SEED_MAX
const SEED_NOTICE = `Seed must be a whole number from 0 to ${SEED_MAX.toLocaleString('en-US')}.`

/** Throw k more darts (k >= 1, n + k <= MAX_DARTS). New arrays when the board grows, so earlier states never change. */
function extend(state: McState, k: number): McState {
  const t = TARGETS[state.settings.target]
  const seed = state.settings.seed
  const start = state.n
  const end = start + k
  let { hits } = state
  const grows = Math.min(end, BOARD_MAX) > start
  const xs = grows ? state.xs.slice() : state.xs
  const ys = grows ? state.ys.slice() : state.ys
  const hit = grows ? state.hit.slice() : state.hit
  const checkpointHits = state.checkpointHits.slice()
  for (let i = start; i < end; i++) {
    const d = dartAt(t, seed, i)
    if (d.hit) hits++
    if (i < BOARD_MAX) {
      xs[i] = d.x
      ys[i] = d.y
      hit[i] = d.hit ? 1 : 0
    }
    if (CHECKPOINTS[checkpointHits.length] === i + 1) checkpointHits.push(hits)
  }
  return { ...state, n: end, hits, xs, ys, hit, checkpointHits, notice: null }
}

export function mcReducer(state: McState, action: McAction): McState {
  const s = state.settings
  switch (action.type) {
    case 'set':
      if (action.key === 'target') {
        if (!TARGET_IDS.includes(action.value)) throw new RangeError(`unknown target ${action.value}`)
        return action.value === s.target ? state : emptyRun({ ...s, target: action.value })
      }
      if (!validSeed(action.value)) return { ...state, notice: SEED_NOTICE }
      return action.value === s.seed ? state : emptyRun({ ...s, seed: action.value })
    case 'reseed':
      if (!validSeed(action.seed)) return { ...state, notice: SEED_NOTICE }
      return emptyRun({ ...s, seed: action.seed })
    case 'add': {
      const room = MAX_DARTS - state.n
      if (!(Number.isInteger(action.k) && action.k >= 1) || room <= 0) return state
      return extend(state, Math.min(action.k, room))
    }
    case 'play': {
      if (!(Number.isInteger(action.steps) && action.steps >= 1) || state.n >= MAX_DARTS) return state
      let next = state
      for (let j = 0; j < action.steps && next.n < MAX_DARTS; j++) next = extend(next, Math.min(playBatch(next.n), MAX_DARTS - next.n))
      return next
    }
    case 'reset':
      return emptyRun({ ...s })
  }
}

export interface McReadouts {
  n: number
  hits: number
  truth: number
  /** Null before the first dart. */
  estimate: number | null
  error: number | null
  /** Standard error at this n, from theory (not from the darts). */
  se: number | null
  /** error / se. */
  z: number | null
  /** |error| <= Z95 x se. */
  inBand: boolean | null
  /** n === MAX_DARTS: Add and Play do nothing until a reset. */
  full: boolean
}

export function readouts(state: McState): McReadouts {
  const t = TARGETS[state.settings.target]
  const { n, hits } = state
  if (n === 0) return { n, hits, truth: t.truth, estimate: null, error: null, se: null, z: null, inBand: null, full: false }
  const estimate = estimateOf(t, hits, n)
  const error = estimate - t.truth
  const se = standardError(t, n)
  return { n, hits, truth: t.truth, estimate, error, se, z: error / se, inBand: Math.abs(error) <= Z95 * se, full: n >= MAX_DARTS }
}

export const CURVE_POINTS = 201

export interface BoardPicture {
  xDomain: readonly [number, number]
  yDomain: readonly [number, number]
  /** The curve's outline, for drawing over the darts. */
  curveXs: number[]
  curveYs: number[]
  /** Darts drawn on the board: min(n, BOARD_MAX). */
  count: number
}

export function boardPicture(state: McState): BoardPicture {
  const t = TARGETS[state.settings.target]
  const [a, b] = t.xDomain
  const curveXs = Array.from({ length: CURVE_POINTS }, (_, i) => a + ((b - a) * i) / (CURVE_POINTS - 1))
  return { xDomain: t.xDomain, yDomain: [0, t.height], curveXs, curveYs: curveXs.map(t.f), count: Math.min(state.n, BOARD_MAX) }
}

/** The log10 n axis of both run charts: 1 to MAX_DARTS darts. */
export const LOG_N_DOMAIN: readonly [number, number] = [0, 5]

/** Dart counts with a recorded estimate: every checkpoint reached, then n itself if it is not one. */
function recorded(state: McState): { ns: number[]; hits: number[] } {
  const k = state.checkpointHits.length
  const ns = CHECKPOINTS.slice(0, k)
  const hits = state.checkpointHits.slice()
  if (state.n > 0 && ns[k - 1] !== state.n) {
    ns.push(state.n)
    hits.push(state.hits)
  }
  return { ns, hits }
}

export interface RunningPicture {
  /** log10 of each recorded dart count, and the estimate there. */
  logNs: number[]
  estimates: number[]
  truth: number
  /** The 95% band truth +- Z95 x SE(n) over every checkpoint. */
  bandLogNs: number[]
  lower: number[]
  upper: number[]
  /** Fixed per target: the band at n = 10 just fits. */
  yDomain: readonly [number, number]
}

export function runningPicture(state: McState): RunningPicture {
  const t = TARGETS[state.settings.target]
  const { ns, hits } = recorded(state)
  const half = (n: number) => Z95 * standardError(t, n)
  return {
    logNs: ns.map(Math.log10),
    estimates: ns.map((n, i) => estimateOf(t, hits[i], n)),
    truth: t.truth,
    bandLogNs: CHECKPOINTS.map(Math.log10),
    lower: CHECKPOINTS.map((n) => t.truth - half(n)),
    upper: CHECKPOINTS.map((n) => t.truth + half(n)),
    yDomain: [t.truth - half(10), t.truth + half(10)],
  }
}

export interface ErrorPicture {
  /** log10 of each recorded dart count, and log10 |estimate - truth| there, raised to the axis floor when smaller. */
  logNs: number[]
  logErrors: number[]
  /** log10 SE(n) over every checkpoint: a straight line of slope -1/2. */
  seLogNs: number[]
  seLogs: number[]
  /** Whole powers of ten: from floor(log10 SE(1)) - 3 to ceil(log10 SE(1)). */
  yDomain: readonly [number, number]
}

export function errorPicture(state: McState): ErrorPicture {
  const t = TARGETS[state.settings.target]
  const { ns, hits } = recorded(state)
  const c = Math.log10(standardError(t, 1))
  const yDomain: readonly [number, number] = [Math.floor(c) - 3, Math.ceil(c) + 0] // + 0 turns -0 into 0
  return {
    logNs: ns.map(Math.log10),
    logErrors: ns.map((n, i) => Math.max(yDomain[0], Math.log10(Math.abs(estimateOf(t, hits[i], n) - t.truth)))),
    seLogNs: CHECKPOINTS.map(Math.log10),
    seLogs: CHECKPOINTS.map((n) => Math.log10(standardError(t, n))),
    yDomain,
  }
}
