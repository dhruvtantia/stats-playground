'use client'

import { useEffect, useState } from 'react'
import { easeOutCubic, lerpArrays } from '@/lib/figures/tween'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

type Frame = { key: string; from: readonly number[]; to: readonly number[]; t: number }

function sameValues(a: readonly number[], b: readonly number[]): boolean {
  if (a === b) return true
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

const shownOf = (f: Frame) => (f.t >= 1 ? f.to : lerpArrays(f.from, f.to, easeOutCubic(f.t)))

/**
 * The values to draw: when `target` changes and `key` does not, they move from what is on screen to the target over
 * durationMs (ease-out cubic). A new key, a new length or reduced motion jumps straight to the target (F2, D74).
 */
export function useTween(target: readonly number[], key: string, durationMs = 180): readonly number[] {
  const reduced = usePrefersReducedMotion()
  const [stored, setFrame] = useState<Frame>(() => ({ key, from: target, to: target, t: 1 }))
  // A new target is adopted during render, and this render already uses it (the stored frame updates on the re-render).
  let frame = stored
  if (frame.key !== key || !sameValues(frame.to, target)) {
    const shown = shownOf(frame)
    const jump = reduced || frame.key !== key || shown.length !== target.length
    frame = { key, from: jump ? target : shown, to: target, t: jump ? 1 : 0 }
    setFrame(frame)
  }
  const { from, to } = frame
  useEffect(() => {
    if (from === to) return
    const start = performance.now()
    let raf = requestAnimationFrame(function tick(now: number) {
      const t = Math.min(1, (now - start) / durationMs)
      setFrame((f) => (f.from === from && f.to === to ? { ...f, t } : f))
      if (t < 1) raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [from, to, durationMs])
  return shownOf(frame)
}
