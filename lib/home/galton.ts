// Galton board for the home page hero (L1, PROJECT.md section 4.10, decision D105).
// A ball meets ROWS rows of pegs and goes right with probability p at each, so the column it lands in (its
// number of rights) is Binomial(ROWS, p). Each ball keeps the tilt p it was released with, so the expected pile
// is the sum of its balls' binomial probabilities. Balls fill the columns for one cycle of N_CYCLE balls; the
// full pile is held, drained through the floor, and the next cycle starts.
// Board units: the horizontal gap between pegs is 1; y grows downward, 0 at the first peg row.
// stepBoard mutates the board in place: it runs every animation frame.

import { createRng, type Rng } from '@/lib/stats/rng'

/** Peg rows a ball passes; columns are 0..ROWS (the number of rights). */
export const ROWS = 14
export const BINS = ROWS + 1
/** Vertical units between peg rows. */
export const ROW_H = 0.55
/** Ball radius and peg radius (units). */
export const BALL_R = 0.1
export const PEG_R = 0.05
/** Balls side by side in a column, and the vertical step between stacked rows. */
export const PER_ROW = 3
export const STACK_STEP = 0.21
/** Column height (units) and balls one column holds. */
export const COLUMN_H = 5
export const CAPACITY = PER_ROW * Math.floor(COLUMN_H / STACK_STEP)
/** y of the column tops and of the floor. */
export const COLUMN_TOP = ROWS * ROW_H + 0.1
export const FLOOR = COLUMN_TOP + COLUMN_H
/** Where balls enter (above the first peg) and how long that drop takes. */
export const ENTRY_Y = -1.6
export const ENTRY_SECONDS = 0.3
/** Seconds per peg row, the bounce height off a peg, and gravity in the column (units / s^2). */
export const HOP_SECONDS = 0.085
export const BOUNCE = 0.14
export const GRAVITY = 40
/** Balls released per second while a cycle fills. */
export const SPAWN_PER_SECOND = 24
/** The tilt range: p at the far left and far right of the hero. */
export const P_MIN = 0.3
export const P_MAX = 0.7
/** Balls per cycle: the tallest expected column over the tilt range (max_k P(K = k) = 0.22903 at p = 0.3) fills 80%. */
export const N_CYCLE = 241
/** Seconds the full pile is held, and the drain's length. */
export const HOLD_SECONDS = 2.5
export const DRAIN_SECONDS = 0.9
/** Longest step simulated at once. */
export const MAX_DT = 0.05
/** Time constant with which the tilt follows the pointer, and returns to 0.5 when it leaves. */
export const TILT_SECONDS = 0.3
/** Seed of the hero's generator (the site's default seed, D50). */
export const HERO_SEED = 12345
/** Gap between a ball's centre and the peg it sits on. */
const CONTACT = BALL_R + PEG_R

const CHOOSE: number[] = (() => {
  const c = [1]
  for (let k = 1; k <= ROWS; k++) c.push((c[k - 1] * (ROWS - k + 1)) / k)
  return c
})()

/** P(K = k) for K ~ Binomial(ROWS, p). Exact binomial coefficients; p^0 = 1 so p = 0 and p = 1 work. */
export function binomialPmf(k: number, p: number): number {
  if (!(p >= 0 && p <= 1)) throw new RangeError(`p must be in [0, 1], got ${p}`)
  if (!Number.isInteger(k) || k < 0 || k > ROWS) return 0
  return CHOOSE[k] * p ** k * (1 - p) ** (ROWS - k)
}

/** A ball in flight. `bits` bit i is 1 when it goes right at peg row i; `k` counts the 1s (its column). */
export type Ball = {
  age: number
  bits: number
  k: number
  /** The tilt it was released with. */
  p: number
  /** Its place in the column (stack index), reserved when it leaves the last peg row; -1 before. */
  slot: number
  /** Seconds from leaving the last peg row to resting on the pile. */
  fallSeconds: number
}

export type Phase = 'filling' | 'holding' | 'draining'

export type Board = {
  balls: Ball[]
  /** Balls resting in each column (index = column). A slot is filled when its ball has landed. */
  filled: Uint8Array[]
  /** Balls released this cycle that will land in each column (decided at release: its path is drawn then). */
  committed: Uint16Array
  /** Slots reserved in each column (landed or still falling into it). */
  reserved: Uint16Array
  /** Balls landed in each column this cycle. */
  landed: Uint16Array
  /** Expected balls per column this cycle: the sum of P(K = k) over the landed balls' tilts. */
  expected: Float64Array
  /** Balls landed in each column over every cycle, never reset (tests and readouts). */
  landedTotal: Uint32Array
  phase: Phase
  /** Seconds since the phase began. */
  phaseTime: number
  /** Balls released this cycle. */
  released: number
  /** A column's committed balls reached CAPACITY this cycle: no more releases until the next cycle, so no column overflows. */
  full: boolean
  cycle: number
  spawnDebt: number
  rng: Rng
}

export function createBoard(seed: number = HERO_SEED): Board {
  return {
    balls: [],
    filled: Array.from({ length: BINS }, () => new Uint8Array(CAPACITY)),
    committed: new Uint16Array(BINS),
    reserved: new Uint16Array(BINS),
    landed: new Uint16Array(BINS),
    expected: new Float64Array(BINS),
    landedTotal: new Uint32Array(BINS),
    phase: 'filling',
    phaseTime: 0,
    released: 0,
    full: false,
    cycle: 0,
    spawnDebt: 0,
    rng: createRng(seed),
  }
}

/** Seconds from release to leaving the last peg row. */
export const EXIT_SECONDS = ENTRY_SECONDS + ROWS * HOP_SECONDS

/** x of column k's centre. */
export function columnX(k: number): number {
  return k - ROWS / 2
}

/** Horizontal gap between ball centres in a stacked row. */
export const SLOT_SPREAD = 0.22

/** Centre of stack index j in column k: rows of PER_ROW balls from the floor up, in a plain grid. */
export function slotPosition(k: number, j: number): { x: number; y: number } {
  const row = Math.floor(j / PER_ROW)
  const col = j % PER_ROW
  return { x: columnX(k) + (col - (PER_ROW - 1) / 2) * SLOT_SPREAD, y: FLOOR - BALL_R - row * STACK_STEP }
}

/** Speed (units / s, downward) with which a ball starts its fall: the hops' average speed, one row per hop. */
const EXIT_SPEED = ROW_H / HOP_SECONDS

/** Seconds to fall from the exit point to stack index j of column k: d = v t + g t^2 / 2. */
export function fallSeconds(k: number, j: number): number {
  const d = slotPosition(k, j).y - (ROWS * ROW_H - CONTACT)
  return (-EXIT_SPEED + Math.sqrt(EXIT_SPEED * EXIT_SPEED + 2 * GRAVITY * d)) / GRAVITY
}

/**
 * Where a ball in flight is drawn (units). Entry: from (0, ENTRY_Y) down to resting on peg 0, accelerating.
 * Hop i (row i to row i + 1): x eases out by half a peg toward its side, y rises BOUNCE off the peg and falls
 * one row, so each hop is a short arc. Below the last row: falls under gravity into its column slot.
 */
export function ballPosition(b: Ball): { x: number; y: number } {
  if (b.age < ENTRY_SECONDS) {
    const u = b.age / ENTRY_SECONDS
    return { x: 0, y: ENTRY_Y + (-CONTACT - ENTRY_Y) * u * u }
  }
  const hopTime = b.age - ENTRY_SECONDS
  if (hopTime < ROWS * HOP_SECONDS) {
    const i = Math.min(ROWS - 1, Math.floor(hopTime / HOP_SECONDS))
    const u = (hopTime - i * HOP_SECONDS) / HOP_SECONDS
    let x = 0
    for (let r = 0; r < i; r++) x += (b.bits >> r) & 1 ? 0.5 : -0.5
    const dir = (b.bits >> i) & 1 ? 0.5 : -0.5
    const y0 = i * ROW_H - CONTACT
    return { x: x + dir * (1 - (1 - u) * (1 - u)), y: y0 - BOUNCE * 4 * u * (1 - u) + ROW_H * u * u }
  }
  const exitX = columnX(b.k)
  const exitY = ROWS * ROW_H - CONTACT
  if (b.slot < 0) return { x: exitX, y: exitY }
  const t = Math.min(hopTime - ROWS * HOP_SECONDS, b.fallSeconds)
  const target = slotPosition(b.k, b.slot)
  const u = b.fallSeconds > 0 ? t / b.fallSeconds : 1
  return { x: exitX + (target.x - exitX) * Math.min(1, 2 * u), y: exitY + EXIT_SPEED * t + (GRAVITY * t * t) / 2 }
}

function checkP(p: number): void {
  if (!(p >= 0 && p <= 1)) throw new RangeError(`p must be in [0, 1], got ${p}`)
}

function release(board: Board, p: number): void {
  let bits = 0
  let k = 0
  for (let i = 0; i < ROWS; i++) {
    if (board.rng.next() < p) {
      bits |= 1 << i
      k += 1
    }
  }
  board.balls.push({ age: 0, bits, k, p, slot: -1, fallSeconds: 0 })
  board.released += 1
  board.committed[k] += 1
  if (board.committed[k] >= CAPACITY) board.full = true
}

function resetCycle(board: Board): void {
  for (const f of board.filled) f.fill(0)
  board.committed.fill(0)
  board.reserved.fill(0)
  board.landed.fill(0)
  board.expected.fill(0)
  board.released = 0
  board.full = false
  board.cycle += 1
}

/**
 * Advance the board by dt seconds (clamped to [0, MAX_DT]); new balls get the tilt p.
 * filling: release SPAWN_PER_SECOND * dt balls (fractions carried over) until N_CYCLE are released or one
 *   column has CAPACITY balls committed to it (each ball's path is drawn at release, ROWS rng.next() calls, right
 *   when rng.next() < p); when none is left in flight, hold.
 * holding: HOLD_SECONDS, then draining. draining: DRAIN_SECONDS (the view drops the pile through the floor);
 *   releases restart at its start; at its end the columns are emptied and the next cycle counts from 0.
 * Every ball: its age grows by dt; on leaving the last peg row it reserves the next index of its column; when
 *   its fall ends it fills that index, adds 1 to `landed` and
 *   `landedTotal`, and adds P(K = k) at its own p to every column's `expected`.
 */
export function stepBoard(board: Board, dt: number, p: number): void {
  checkP(p)
  if (!(dt >= 0)) throw new RangeError(`dt must be >= 0, got ${dt}`)
  const t = Math.min(dt, MAX_DT)
  board.phaseTime += t

  let keep = 0
  for (let i = 0; i < board.balls.length; i++) {
    const b = board.balls[i]
    b.age += t
    if (b.slot < 0 && b.age >= EXIT_SECONDS) {
      b.slot = board.reserved[b.k]++
      b.fallSeconds = fallSeconds(b.k, b.slot)
    }
    if (b.slot >= 0 && b.age >= EXIT_SECONDS + b.fallSeconds) {
      board.filled[b.k][b.slot] = 1
      board.landed[b.k] += 1
      board.landedTotal[b.k] += 1
      for (let k = 0; k < BINS; k++) board.expected[k] += binomialPmf(k, b.p)
      continue
    }
    board.balls[keep++] = b
  }
  board.balls.length = keep

  if (board.phase === 'filling') {
    if (board.released < N_CYCLE && !board.full) {
      board.spawnDebt += SPAWN_PER_SECOND * t
      while (board.spawnDebt >= 1 && board.released < N_CYCLE) {
        board.spawnDebt -= 1
        release(board, p)
      }
    } else if (board.balls.length === 0) {
      board.phase = 'holding'
      board.phaseTime = 0
      board.spawnDebt = 0
    }
  } else if (board.phase === 'holding') {
    if (board.phaseTime >= HOLD_SECONDS) {
      board.phase = 'draining'
      board.phaseTime = 0
    }
  } else if (board.phaseTime >= DRAIN_SECONDS) {
    resetCycle(board)
    board.phase = 'filling'
    board.phaseTime = 0
  }
}

/** Run the board for `seconds` in steps of MAX_DT at tilt p (used to start part-way through a cycle). */
export function advance(board: Board, seconds: number, p: number): void {
  const steps = Math.round(seconds / MAX_DT)
  for (let i = 0; i < steps; i++) stepBoard(board, MAX_DT, p)
}

/** Run the board at tilt p until its first full pile is held (the still picture for reduced motion). */
export function settle(board: Board, p: number): void {
  for (let i = 0; i < 100000 && board.phase === 'filling'; i++) stepBoard(board, MAX_DT, p)
}

/** Pointer position across the hero (0 = left edge, 1 = right edge) to a tilt in [P_MIN, P_MAX]; clamped. */
export function pointerToP(fraction: number): number {
  if (Number.isNaN(fraction)) return 0.5
  const f = Math.min(1, Math.max(0, fraction))
  return P_MIN + f * (P_MAX - P_MIN)
}

/** Move the tilt toward its target with time constant TILT_SECONDS (dt clamped to [0, MAX_DT]). */
export function easeP(current: number, target: number, dt: number): number {
  const t = Math.min(Math.max(dt, 0), MAX_DT)
  return target + (current - target) * Math.exp(-t / TILT_SECONDS)
}
