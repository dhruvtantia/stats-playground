// Tests for the home page Galton board (L1, PROJECT.md section 4.10, D105). Written before the code was final (D24, D72).
// Reference probabilities: exact binomial C(14, k) p^k (1 - p)^(14 - k), computed in Python with math.comb,
// never from our own output. Simulation bands are set from theory before running and are never widened (D7).
import { describe, expect, it } from 'vitest'
import {
  BALL_R,
  BINS,
  CAPACITY,
  COLUMN_TOP,
  DRAIN_SECONDS,
  ENTRY_SECONDS,
  EXIT_SECONDS,
  FLOOR,
  HERO_SEED,
  HOLD_SECONDS,
  HOP_SECONDS,
  MAX_DT,
  N_CYCLE,
  P_MAX,
  P_MIN,
  ROWS,
  ROW_H,
  SPAWN_PER_SECOND,
  TILT_SECONDS,
  advance,
  ballPosition,
  binomialPmf,
  columnX,
  createBoard,
  easeP,
  fallSeconds,
  pointerToP,
  settle,
  slotPosition,
  stepBoard,
  type Ball,
  type Board,
} from './galton'

const FRAME = 1 / 60

/** C(14, k): Binomial(14, 0.5) is C(14, k) / 16384, exact in binary floating point. */
const CHOOSE_14 = [1, 14, 91, 364, 1001, 2002, 3003, 3432, 3003, 2002, 1001, 364, 91, 14, 1]
/** Binomial(14, 0.3), Python math.comb, 15 significant digits. */
const PMF_03 = [
  0.00678223072848999, 0.04069338437094, 0.11336014217619, 0.19433167230204, 0.22903375664169, 0.19631464855002,
  0.12620227406787, 0.06181335872712, 0.02318000952267, 0.00662285986362, 0.00141918425649, 0.00022117157244,
  2.369695419e-5, 1.56243654e-6, 4.782969e-8,
]
/** The tallest Binomial(14, p) probability over p in [0.3, 0.7]: k = 4 at p = 0.3. */
const MAX_PMF = 0.22903375664168985

const sum = (xs: ArrayLike<number>) => Array.from(xs).reduce((a, b) => a + b, 0)
const landedNow = (b: Board) => sum(b.landed)

/** Step a board in frames of 1/60 s at tilt p until at least n balls have landed in total. */
function runUntilLanded(board: Board, n: number, p: number): void {
  while (sum(board.landedTotal) < n) stepBoard(board, FRAME, p)
}

describe('constants (section 4.10)', () => {
  it('match the plan', () => {
    expect(ROWS).toBe(14)
    expect(BINS).toBe(15)
    expect([P_MIN, P_MAX]).toEqual([0.3, 0.7])
    expect(SPAWN_PER_SECOND).toBe(24)
    expect(CAPACITY).toBe(69)
    expect([HOLD_SECONDS, DRAIN_SECONDS]).toEqual([2.5, 0.9])
    expect(MAX_DT).toBe(0.05)
    expect(TILT_SECONDS).toBe(0.3)
    expect(HERO_SEED).toBe(12345)
  })

  it('N_CYCLE is floor(0.8 x CAPACITY / max P(K = k)) = 241', () => {
    expect(N_CYCLE).toBe(Math.floor((0.8 * CAPACITY) / MAX_PMF))
    expect(N_CYCLE).toBe(241)
  })

  it('a full column still fits under the pegs: its top ball is below the column tops', () => {
    expect(slotPosition(0, CAPACITY - 1).y - BALL_R).toBeGreaterThan(COLUMN_TOP)
  })
})

describe('binomialPmf', () => {
  it('p = 0.5 is C(14, k) / 16384', () => {
    for (let k = 0; k <= ROWS; k++) expect(binomialPmf(k, 0.5)).toBeCloseTo(CHOOSE_14[k] / 16384, 15)
  })

  it('p = 0.3 matches the exact binomial to 1e-14', () => {
    for (let k = 0; k <= ROWS; k++) expect(Math.abs(binomialPmf(k, 0.3) - PMF_03[k])).toBeLessThan(1e-14)
  })

  it('p = 0.7 mirrors p = 0.3', () => {
    for (let k = 0; k <= ROWS; k++) expect(binomialPmf(k, 0.7)).toBeCloseTo(binomialPmf(ROWS - k, 0.3), 15)
  })

  it('sums to 1, and p = 0 and p = 1 put everything at the ends', () => {
    for (const p of [0, 0.3, 0.42, 0.5, 0.7, 1]) {
      let s = 0
      for (let k = 0; k <= ROWS; k++) s += binomialPmf(k, p)
      expect(s).toBeCloseTo(1, 14)
    }
    expect(binomialPmf(0, 0)).toBe(1)
    expect(binomialPmf(ROWS, 1)).toBe(1)
  })

  it('is 0 off the support and rejects p outside [0, 1]', () => {
    expect(binomialPmf(-1, 0.5)).toBe(0)
    expect(binomialPmf(ROWS + 1, 0.5)).toBe(0)
    expect(binomialPmf(2.5, 0.5)).toBe(0)
    for (const p of [-0.01, 1.01, NaN]) expect(() => binomialPmf(3, p)).toThrow(RangeError)
  })
})

describe('the simulation', () => {
  it.each([
    [0.5, CHOOSE_14.map((c) => c / 16384)],
    [0.3, PMF_03],
  ])('p = %s: 20,000 landings are Binomial(14, p) within 4 standard errors per column', (p, pmf) => {
    const board = createBoard(HERO_SEED)
    runUntilLanded(board, 20000, p)
    const n = sum(board.landedTotal)
    for (let k = 0; k < BINS; k++) {
      const se = Math.sqrt(n * pmf[k] * (1 - pmf[k]))
      expect(Math.abs(board.landedTotal[k] - n * pmf[k])).toBeLessThanOrEqual(4 * se + 1e-9)
    }
    // Mean column: 14p, SE sqrt(14 p (1 - p) / n).
    const mean = Array.from(board.landedTotal).reduce((a, c, k) => a + c * k, 0) / n
    expect(Math.abs(mean - 14 * p)).toBeLessThanOrEqual(4 * Math.sqrt((14 * p * (1 - p)) / n))
  })

  it('every ball lands in the column of its number of rights', () => {
    const board = createBoard(4)
    for (let i = 0; i < 600; i++) {
      stepBoard(board, FRAME, 0.5)
      for (const b of board.balls) {
        let ones = 0
        for (let r = 0; r < ROWS; r++) ones += (b.bits >> r) & 1
        expect(b.k).toBe(ones)
        expect(b.bits).toBeLessThan(2 ** ROWS)
      }
    }
  })

  it('no ball is lost: released = landed this cycle + in the air, while filling', () => {
    const board = createBoard(7)
    for (let i = 0; i < 3000; i++) {
      stepBoard(board, FRAME * (1 + (i % 3)), 0.3 + 0.4 * ((i % 11) / 10))
      if (board.phase === 'filling') expect(board.released).toBe(landedNow(board) + board.balls.length)
      for (let k = 0; k < BINS; k++) expect(board.reserved[k]).toBeLessThanOrEqual(CAPACITY)
    }
  })

  it('p = 1 sends every ball to column 14 and p = 0 to column 0', () => {
    const right = createBoard(5)
    const left = createBoard(5)
    runUntilLanded(right, 300, 1)
    runUntilLanded(left, 300, 0)
    expect(right.landedTotal[ROWS]).toBe(sum(right.landedTotal))
    expect(left.landedTotal[0]).toBe(sum(left.landedTotal))
  })

  it('each ball keeps the tilt it was released with: expected = the sum of its balls\u2019 probabilities', () => {
    const board = createBoard(11)
    const ps: number[] = []
    for (let i = 0; i < 400; i++) {
      const p = i < 200 ? 0.3 : 0.7
      stepBoard(board, FRAME, p)
    }
    for (let i = 0; i < 200; i++) stepBoard(board, FRAME, 0.5) // releases at 0.5 too
    // Rebuild the expectation from scratch: every landed ball this cycle contributed P(K = k) at its own p.
    // Run a twin board with the same seed and record each ball's p at landing.
    const twin = createBoard(11)
    const seen = new Set<Ball>()
    for (let i = 0; i < 600; i++) {
      const before = new Set(twin.balls)
      stepBoard(twin, FRAME, i < 200 ? 0.3 : i < 400 ? 0.7 : 0.5)
      for (const b of before) if (!twin.balls.includes(b) && !seen.has(b)) {
        seen.add(b)
        ps.push(b.p)
      }
    }
    expect(ps.length).toBe(landedNow(board))
    for (let k = 0; k < BINS; k++) {
      const e = ps.reduce((a, p) => a + binomialPmf(k, p), 0)
      expect(board.expected[k]).toBeCloseTo(e, 9)
    }
    expect(sum(board.expected)).toBeCloseTo(landedNow(board), 9)
  })

  it('is reproducible from the seed', () => {
    const a = createBoard(2024)
    const b = createBoard(2024)
    const c = createBoard(2025)
    advance(a, 10, 0.45)
    advance(b, 10, 0.45)
    advance(c, 10, 0.45)
    expect(Array.from(a.landedTotal)).toEqual(Array.from(b.landedTotal))
    expect(a.balls).toEqual(b.balls)
    expect(Array.from(a.landedTotal)).not.toEqual(Array.from(c.landedTotal))
  })

  it('clamps a long frame to MAX_DT, and a step of 0 releases nothing and moves nothing', () => {
    const a = createBoard(1)
    const b = createBoard(1)
    stepBoard(a, 5, 0.5)
    stepBoard(b, MAX_DT, 0.5)
    expect(a.balls).toEqual(b.balls)
    expect(a.released).toBe(Math.floor(SPAWN_PER_SECOND * MAX_DT))
    const before = JSON.stringify(a.balls)
    stepBoard(a, 0, 0.5)
    expect(JSON.stringify(a.balls)).toBe(before)
  })

  it('rejects p outside [0, 1] and dt below 0 or NaN', () => {
    const board = createBoard(1)
    for (const p of [-0.1, 1.1, NaN]) expect(() => stepBoard(board, FRAME, p)).toThrow(RangeError)
    for (const dt of [-0.01, NaN]) expect(() => stepBoard(board, dt, 0.5)).toThrow(RangeError)
  })
})

describe('the cycle: fill, hold, drain, start again', () => {
  it('fills to N_CYCLE (or a full column), holds 2.5 s, drains 0.9 s, then starts the next cycle empty', () => {
    const board = createBoard(HERO_SEED)
    const seen: string[] = []
    let holdStart = -1
    let drainStart = -1
    let t = 0
    for (let i = 0; i < 2 * 60 * 40 && board.cycle < 2; i++) {
      const phase = board.phase
      stepBoard(board, FRAME, 0.5)
      t += FRAME
      if (board.phase !== phase) {
        seen.push(board.phase)
        if (board.phase === 'holding') {
          holdStart = t
          expect(board.balls).toHaveLength(0)
          expect(landedNow(board)).toBe(board.released)
          expect(board.released === N_CYCLE || board.full).toBe(true)
        }
        if (board.phase === 'draining') {
          drainStart = t
          expect(drainStart - holdStart).toBeCloseTo(HOLD_SECONDS, 1)
        }
        if (board.phase === 'filling') {
          expect(t - drainStart).toBeCloseTo(DRAIN_SECONDS, 1)
          expect(landedNow(board)).toBe(0)
          expect(sum(board.reserved)).toBe(0)
          expect(sum(board.expected)).toBe(0)
          expect(board.full).toBe(false)
        }
      }
    }
    expect(seen.slice(0, 3)).toEqual(['holding', 'draining', 'filling'])
    expect(board.cycle).toBeGreaterThanOrEqual(1)
  })

  it('settle stops at the first held pile; a full column ends the cycle early', () => {
    const board = createBoard(HERO_SEED)
    settle(board, 0.5)
    expect(board.phase).toBe('holding')
    expect(landedNow(board)).toBe(board.released)
    for (let k = 0; k < BINS; k++) expect(board.reserved[k]).toBeLessThanOrEqual(CAPACITY)
    // At p = 1 every ball goes to column 14: releases stop at exactly CAPACITY, long before N_CYCLE.
    const piled = createBoard(3)
    settle(piled, 1)
    expect(piled.full).toBe(true)
    expect(piled.released).toBe(CAPACITY)
    expect(piled.landed[ROWS]).toBe(CAPACITY)
  })
})

describe('where balls are drawn', () => {
  const ball = (bits: number): Ball => {
    let k = 0
    for (let r = 0; r < ROWS; r++) k += (bits >> r) & 1
    return { age: 0, bits, k, p: 0.5, slot: -1, fallSeconds: 0 }
  }

  it('touches each peg it bounces off: at the start of hop i it sits on peg row i', () => {
    const b = ball(0b10110010110101)
    let x = 0
    for (let i = 0; i < ROWS; i++) {
      b.age = ENTRY_SECONDS + i * HOP_SECONDS
      const q = ballPosition(b)
      expect(q.x).toBeCloseTo(x, 9)
      expect(q.y).toBeLessThan(i * ROW_H) // above the peg
      expect(i * ROW_H - q.y).toBeCloseTo(BALL_R + 0.05, 9) // resting on it: ball radius + peg radius
      x += (b.bits >> i) & 1 ? 0.5 : -0.5
    }
    expect(x).toBe(columnX(b.k))
  })

  it('moves smoothly: at 60 frames a second no step is longer than 0.45 units, from entry to rest', () => {
    for (const bits of [0, 2 ** ROWS - 1, 0b10110010110101, 0b01010101010101]) {
      const b = ball(bits)
      let prev = ballPosition(b)
      for (let f = 1; f < 240; f++) {
        b.age = f * FRAME
        if (b.slot < 0 && b.age >= EXIT_SECONDS) {
          b.slot = 0
          b.fallSeconds = fallSeconds(b.k, 0)
        }
        const q = ballPosition(b)
        expect(Math.hypot(q.x - prev.x, q.y - prev.y)).toBeLessThan(0.45)
        prev = q
        if (b.age > EXIT_SECONDS + b.fallSeconds) break
      }
      // It ends exactly where it rests in the pile.
      const rest = slotPosition(b.k, 0)
      b.age = EXIT_SECONDS + b.fallSeconds
      expect(ballPosition(b).x).toBeCloseTo(rest.x, 9)
      expect(ballPosition(b).y).toBeCloseTo(rest.y, 9)
    }
  })

  it('stacks inside its column walls, from the floor up', () => {
    for (let k = 0; k < BINS; k++) {
      for (let j = 0; j < CAPACITY; j++) {
        const s = slotPosition(k, j)
        expect(Math.abs(s.x - columnX(k)) + BALL_R).toBeLessThanOrEqual(0.5)
        expect(s.y).toBeLessThanOrEqual(FLOOR - BALL_R + 1e-12)
      }
      expect(slotPosition(k, 0).y).toBeCloseTo(FLOOR - BALL_R, 12)
    }
  })
})

describe('pointerToP and easeP', () => {
  it('maps the pointer across the hero to a tilt from 0.3 to 0.7, clamped', () => {
    expect(pointerToP(0)).toBe(0.3)
    expect(pointerToP(0.5)).toBeCloseTo(0.5, 15)
    expect(pointerToP(1)).toBeCloseTo(0.7, 15)
    expect(pointerToP(-2)).toBe(0.3)
    expect(pointerToP(3)).toBeCloseTo(0.7, 15)
    expect(pointerToP(NaN)).toBe(0.5)
  })

  it('eases toward the target with time constant 0.3 s', () => {
    expect(easeP(0.7, 0.5, 0)).toBe(0.7)
    expect(easeP(0.7, 0.5, 0.05)).toBeCloseTo(0.5 + 0.2 * Math.exp(-1 / 6), 15)
    let p = 0.7
    for (let i = 0; i < 120; i++) p = easeP(p, 0.5, FRAME) // 2 s: 0.2 x exp(-20 / 3) = 2.5e-4
    expect(Math.abs(p - 0.5)).toBeLessThan(3e-4)
    expect(easeP(0.3, 0.5, 5)).toBeCloseTo(easeP(0.3, 0.5, MAX_DT), 15)
  })
})
