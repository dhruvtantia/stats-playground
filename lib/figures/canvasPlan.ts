// What CanvasPoints draws on each render (F2, decision D74).

export interface CanvasDrawn {
  /** Size, domains and revision the canvas was drawn for, joined into one string. */
  key: string
  /** Points [0, drawn) are already on the canvas. */
  drawn: number
}

/** Clear and draw [0, count) when nothing is drawn, the key changed or the count went down; else draw only [drawn, count). */
export function canvasPlan(prev: CanvasDrawn | null, key: string, count: number): { clear: boolean; from: number; to: number } {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`count must be an integer >= 0, got ${count}`)
  if (prev === null || prev.key !== key || count < prev.drawn) return { clear: true, from: 0, to: count }
  return { clear: false, from: prev.drawn, to: count }
}
