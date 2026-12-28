'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { palette } from '@/lib/design/tokens'
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion'
import {
  BALL_R,
  BINS,
  COLUMN_TOP,
  ENTRY_Y,
  FLOOR,
  HERO_SEED,
  PEG_R,
  PER_ROW,
  ROWS,
  ROW_H,
  STACK_STEP,
  advance,
  ballPosition,
  columnX,
  createBoard,
  easeP,
  pointerToP,
  settle,
  slotPosition,
  stepBoard,
  type Board,
} from '@/lib/home/galton'

// Home page hero (L2, decision D106): a Galton board drawn on a canvas beside (desktop) or under (phone) the text.
// Flat (DESIGN.md): Graphite pegs, funnel, floor and resting balls, Hairline column walls, Ink falling balls and
// one Ink line for the expected pile. No glow, shadow or gradient.
// Runs only while playing, on screen and in a visible tab. Reduced motion: one full pile, still, plus Play.
// Pointer or touch across the hero tilts the board (p from 0.3 to 0.7); the listeners sit on the section and the
// section never cancels a scroll (touch-action: pan-y), so the text never blocks it.

const MAX_DPR = 2
/** Board extent in units: one column of margin each side; from above the funnel to just under the floor. */
const LEFT = columnX(0) - 1
const RIGHT = columnX(ROWS) + 1
const TOP = ENTRY_Y - 0.4
const BOTTOM = FLOOR + 0.15
/** Seconds of simulation run before the first frame, so the pile is already forming on load. */
const HEAD_START = 6
/** Downward acceleration of the pile as it drains (units / s^2): it clears the floor in DRAIN_SECONDS. */
const DRAIN_ACCEL = 14

const BUTTON =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink hover:border-ink hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

type View = { width: number; height: number; scale: number; ox: number; oy: number }

/** Fit the board into the slot (px, relative to the section): as large as fits, centred, resting on the slot's floor. */
function fit(width: number, height: number, slot: DOMRect, section: DOMRect): View {
  const sx = slot.left - section.left
  const sy = slot.top - section.top
  const scale = Math.min(slot.width / (RIGHT - LEFT), slot.height / (BOTTOM - TOP))
  return { width, height, scale, ox: sx + slot.width / 2, oy: sy + slot.height - BOTTOM * scale }
}

function draw(ctx: CanvasRenderingContext2D, v: View, board: Board) {
  const X = (x: number) => v.ox + x * v.scale
  const Y = (y: number) => v.oy + y * v.scale
  const r = Math.max(1.25, BALL_R * v.scale)
  const dot = (x: number, y: number, radius: number) => {
    ctx.moveTo(X(x) + radius, Y(y))
    ctx.arc(X(x), Y(y), radius, 0, 2 * Math.PI)
  }
  ctx.clearRect(0, 0, v.width, v.height)
  ctx.lineCap = 'round'

  // Funnel.
  ctx.strokeStyle = palette.graphite
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.moveTo(X(-1.3), Y(TOP + 0.1))
  ctx.lineTo(X(-0.32), Y(-0.75))
  ctx.moveTo(X(1.3), Y(TOP + 0.1))
  ctx.lineTo(X(0.32), Y(-0.75))
  ctx.stroke()

  // Pegs: row i has i + 1 pegs, half a unit apart either side of the centre line.
  ctx.fillStyle = palette.graphite
  ctx.beginPath()
  for (let i = 0; i < ROWS; i++) for (let j = 0; j <= i; j++) dot(j - i / 2, i * ROW_H, Math.max(1, PEG_R * v.scale))
  ctx.fill()

  // Column walls (Hairline) and the floor (Graphite).
  ctx.strokeStyle = palette.hairline
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let k = 0; k <= BINS; k++) {
    const x = Math.round(X(columnX(k) - 0.5)) + 0.5
    ctx.moveTo(x, Y(COLUMN_TOP))
    ctx.lineTo(x, Y(FLOOR))
  }
  ctx.stroke()
  ctx.strokeStyle = palette.graphite
  ctx.beginPath()
  ctx.moveTo(X(columnX(0) - 0.5), Math.round(Y(FLOOR)) + 0.5)
  ctx.lineTo(X(columnX(ROWS) + 0.5), Math.round(Y(FLOOR)) + 0.5)
  ctx.stroke()

  // The pile and its expected outline. While draining, both drop through the floor.
  const drop = board.phase === 'draining' ? (DRAIN_ACCEL * board.phaseTime ** 2) / 2 : 0
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, v.width, Y(FLOOR))
  ctx.clip()
  ctx.fillStyle = palette.graphite
  ctx.beginPath()
  for (let k = 0; k < BINS; k++) {
    const filled = board.filled[k]
    for (let j = 0; j < board.reserved[k]; j++) {
      if (!filled[j]) continue
      const s = slotPosition(k, j)
      dot(s.x, s.y + drop, r)
    }
  }
  ctx.fill()
  // Expected pile: a smooth line through each column's expected height (Catmull-Rom as cubic Beziers).
  const pts = Array.from({ length: BINS }, (_, k) => ({
    x: X(columnX(k)),
    y: Y(FLOOR + drop - (board.expected[k] / PER_ROW) * STACK_STEP),
  }))
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 1.5
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let k = 0; k < BINS - 1; k++) {
    const p0 = pts[Math.max(0, k - 1)]
    const p1 = pts[k]
    const p2 = pts[k + 1]
    const p3 = pts[Math.min(BINS - 1, k + 2)]
    ctx.bezierCurveTo(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6, p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6, p2.x, p2.y)
  }
  ctx.stroke()
  ctx.restore()

  // Balls in flight.
  ctx.fillStyle = palette.ink
  ctx.beginPath()
  for (const b of board.balls) {
    const q = ballPosition(b)
    dot(q.x, q.y, r)
  }
  ctx.fill()
}

export function Hero({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tiltRef = useRef<HTMLSpanElement>(null)
  const boardRef = useRef<Board | null>(null)
  const viewRef = useRef<View | null>(null)
  const pRef = useRef(0.5)
  const targetRef = useRef(0.5)
  // The visitor's choice from the button; until they press it, play unless the OS asks for reduced motion.
  const reduced = usePrefersReducedMotion()
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = choice ?? !reduced
  const [onScreen, setOnScreen] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)

  /** The board, made on first use: a head start when it will move, one full still pile under reduced motion. */
  const getBoard = (still: boolean): Board => {
    if (!boardRef.current) {
      const board = createBoard(HERO_SEED)
      if (still) settle(board, 0.5)
      else advance(board, HEAD_START, 0.5)
      boardRef.current = board
    }
    return boardRef.current
  }

  const paint = () => {
    const ctx = canvasRef.current?.getContext('2d')
    const v = viewRef.current
    if (!ctx || !v || !boardRef.current) return
    draw(ctx, v, boardRef.current)
    if (tiltRef.current) tiltRef.current.textContent = `${Math.round(pRef.current * 100)}%`
  }

  // Size the canvas to the section and fit the board into its slot.
  useEffect(() => {
    const section = sectionRef.current
    const slot = slotRef.current
    const canvas = canvasRef.current
    if (!section || !slot || !canvas) return
    const measure = () => {
      const rect = section.getBoundingClientRect()
      const width = Math.round(rect.width)
      const height = Math.round(rect.height)
      if (width === 0 || height === 0) return
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
      viewRef.current = fit(width, height, slot.getBoundingClientRect(), rect)
      paint()
    }
    const ro = new ResizeObserver(measure)
    ro.observe(section)
    ro.observe(slot)
    measure()
    return () => ro.disconnect()
  }, [])

  // The still picture: when not playing (reduced motion, or paused before any frame), draw a full pile.
  useEffect(() => {
    if (playing) return
    getBoard(true)
    paint()
  }, [playing])

  // Pause when the hero is off screen or the tab is hidden.
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    io.observe(section)
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible')
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const running = playing && onScreen && pageVisible

  // The animation loop: one requestAnimationFrame chain while running.
  useEffect(() => {
    if (!running) return
    let frame = 0
    let last: number | null = null
    const tick = (now: number) => {
      // Made on the first frame, so a run cancelled during hydration (reduced motion found late) stays still.
      const board = getBoard(false)
      const dt = last === null ? 0 : (now - last) / 1000
      last = now
      pRef.current = easeP(pRef.current, targetRef.current, dt)
      stepBoard(board, dt, pRef.current)
      paint()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])

  const tilt = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    targetRef.current = pointerToP((e.clientX - rect.left) / rect.width)
  }
  const release = (e: PointerEvent<HTMLElement>) => {
    if (e.type === 'pointerleave' || e.pointerType !== 'mouse') targetRef.current = 0.5
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      data-testid="hero"
      className="relative overflow-hidden border-b border-hairline touch-pan-y"
      onPointerMove={tilt}
      onPointerDown={tilt}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <canvas ref={canvasRef} aria-hidden="true" data-testid="hero-canvas" className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative mx-auto grid h-[calc(100svh-2.8125rem)] min-h-[30rem] max-h-[48rem] max-w-6xl grid-rows-[auto_minmax(12rem,1fr)] gap-3 px-4 pb-[4.5rem] pt-8 sm:px-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1 md:items-center md:gap-10 md:pt-10">
        <div className="relative z-10">{children}</div>
        <div ref={slotRef} aria-hidden="true" data-testid="hero-board" className="relative h-full min-h-48 md:min-h-[28rem]" />
      </div>
      <div className="absolute inset-x-0 bottom-3 z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <p aria-hidden="true" className="text-small text-graphite">
          Right at each peg: <span ref={tiltRef} className="font-medium text-ink tabular-nums">50%</span>
        </p>
        <button
          type="button"
          onClick={() => setChoice(!playing)}
          aria-label={playing ? 'Pause animation' : 'Play animation'}
          className={BUTTON}
          data-testid="hero-toggle"
        >
          {playing ? <PauseIcon weight="bold" aria-hidden="true" className="size-4" /> : <PlayIcon weight="bold" aria-hidden="true" className="size-4" />}
          {playing ? 'Pause' : 'Play'}
          <span className="hidden sm:inline">animation</span>
        </button>
      </div>
    </section>
  )
}
