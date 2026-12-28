'use client'

import { useMemo, useState } from 'react'
import { CanvasPoints, type PointStyle } from '@/components/figures/CanvasPoints'
import { ContourPlot } from '@/components/figures/ContourPlot'
import { CurveFigure } from '@/components/figures/CurveFigure'
import { contourLevels, sampleGrid } from '@/lib/figures/contour'
import { binomialDist, normalDist } from '@/lib/stats/distributions'
import { createRng } from '@/lib/stats/rng'

// Display fixtures only: the figures are checked here, the statistics in lib/stats tests.
const XS = Array.from({ length: 401 }, (_, i) => -6 + (12 * i) / 400)
const frame = 'mt-4 border border-hairline bg-surface p-2 sm:p-4'
const BUTTON =
  'inline-flex min-h-11 items-center rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink enabled:hover:border-ink enabled:hover:bg-raised'
const STYLES: readonly PointStyle[] = [
  { tone: 'ink', shape: 'dot', size: 1.5 },
  { tone: 'graphite', shape: 'cross', size: 2 },
]

export function CurvesDemo() {
  const [sd, setSd] = useState(1)
  const [a, setA] = useState(-1)
  const [b, setB] = useState(1.5)
  const [count, setCount] = useState(500)
  const curve = useMemo(() => {
    const d = normalDist(0, sd)
    return XS.map((x) => d.pdf(x))
  }, [sd])
  const reference = useMemo(() => XS.map((x) => normalDist(0, 1).pdf(x)), [])
  const stems = useMemo(() => {
    const d = binomialDist(12, 0.4)
    const xs = Array.from({ length: 13 }, (_, k) => k)
    return { xs, ys: xs.map((k) => d.pdf(k)) }
  }, [])
  const points = useMemo(() => {
    const rng = createRng(7)
    const xs = new Float64Array(20000)
    const ys = new Float64Array(20000)
    const groups = new Uint8Array(20000)
    for (let i = 0; i < 20000; i++) {
      xs[i] = rng.next()
      ys[i] = rng.next()
      groups[i] = xs[i] * xs[i] + ys[i] * ys[i] <= 1 ? 0 : 1
    }
    return { xs, ys, groups }
  }, [])
  const grid = useMemo(() => sampleGrid((x, y) => x * x + 3 * y * y, [-2, 2], [-1.5, 1.5], 81, 61), [])
  const levels = useMemo(() => contourLevels(0, 6, 6), [])

  return (
    <div className="mt-8 flex flex-col gap-12">
      <section>
        <h2>CurveFigure: line, shade, handles, tween</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={BUTTON} onClick={() => setSd((v) => (v === 1 ? 0.5 : v === 0.5 ? 2 : 1))}>
            Change the spread (now {sd})
          </button>
        </div>
        <div className={frame}>
          <CurveFigure
            title={`Normal density with SD ${sd}, shaded from ${a} to ${b}`}
            domain={[-6, 6]}
            yMax={sd === 0.5 ? 1 : 0.5}
            curves={[
              { id: 'reference', xs: XS, ys: reference, style: 'dashed', label: 'SD 1', labelX: 2.2 },
              { id: 'main', xs: XS, ys: curve, label: `SD ${sd}`, labelX: 0 },
            ]}
            shades={[{ curve: 'main', from: a, to: b, fill: 'bar' }]}
            markers={[{ x: 0, label: 'Mean', dashed: true }]}
            handles={[
              { id: 'a', x: a, label: 'Left end a', tag: 'a', min: -6, max: b, step: 0.01, onChange: setA },
              { id: 'b', x: b, label: 'Right end b', tag: 'b', min: a, max: 6, step: 0.01, onChange: setB },
            ]}
            xLabel="x"
          />
        </div>
      </section>
      <section>
        <h2>CurveFigure: patterns and stems</h2>
        <div className={frame}>
          <CurveFigure
            title="Normal density with a hatched right tail and a dotted middle"
            domain={[-6, 6]}
            yMax={0.5}
            curves={[{ id: 'main', xs: XS, ys: reference }]}
            shades={[
              { curve: 'main', from: 1.64, to: 6, fill: 'hatch' },
              { curve: 'main', from: -1, to: 1, fill: 'dots' },
            ]}
          />
        </div>
        <div className={frame}>
          <CurveFigure
            title="Binomial(12, 0.4) probabilities, 3 to 6 shaded"
            domain={[-0.5, 12.5]}
            yMax={0.25}
            curves={[{ id: 'pmf', kind: 'stems', ...stems }]}
            shades={[{ curve: 'pmf', from: 3, to: 6, fill: 'bar' }]}
            xTicks={[0, 2, 4, 6, 8, 10, 12]}
          />
        </div>
      </section>
      <section>
        <h2>CanvasPoints</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={BUTTON} onClick={() => setCount((c) => Math.min(20000, c + 2000))}>
            Add 2,000 points
          </button>
          <button type="button" className={BUTTON} onClick={() => setCount(500)}>
            Back to 500
          </button>
        </div>
        <div className={frame}>
          <CanvasPoints
            title={`${count} points in the unit square: dots inside the quarter circle, crosses outside`}
            xDomain={[0, 1]}
            yDomain={[0, 1]}
            height={300}
            count={count}
            styles={STYLES}
            {...points}
            xLabel="x"
          />
        </div>
      </section>
      <section>
        <h2>ContourPlot</h2>
        <div className={frame}>
          <ContourPlot title="Contours of x squared plus 3 y squared" grid={grid} levels={levels} height={260} xLabel="x" yLabel="y" />
        </div>
      </section>
    </div>
  )
}
