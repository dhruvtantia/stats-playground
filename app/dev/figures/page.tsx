import type { Metadata } from 'next'
import { Histogram } from '@/components/figures/Histogram'
import { IntervalStack, type IntervalDatum } from '@/components/figures/IntervalStack'
import { equalWidthEdges } from '@/lib/figures/bins'

export const metadata: Metadata = { title: 'Figures' }

// Display fixtures only: no statistics code lives here.
const RAW: [number, number, boolean][] = [
  [46.2, 54.6, true], [47.9, 56.1, true], [43.8, 52.0, true], [51.3, 59.5, false], [45.0, 53.2, true],
  [48.6, 56.8, true], [44.1, 52.3, true], [46.9, 55.1, true], [41.2, 49.4, false], [47.3, 55.5, true],
  [45.6, 53.8, true], [42.9, 51.1, true], [48.0, 56.2, true], [44.7, 52.9, true], [50.8, 59.0, false],
  [46.4, 54.6, true], [43.5, 51.7, true], [47.7, 55.9, true], [45.2, 53.4, true], [44.0, 52.2, true],
]
const intervals: IntervalDatum[] = RAW.map(([lo, hi, captured], i) => ({ id: i + 1, lo, hi, captured }))

const edges = equalWidthEdges(-3, 3, 12)
const counts = [1, 3, 9, 19, 30, 38, 38, 30, 19, 9, 3, 1]
// The curve formula is a display fixture (standard normal density), not a statistics routine.
const xs = Array.from({ length: 121 }, (_, i) => -3 + i * 0.05)
const ys = xs.map((v) => Math.exp((-v * v) / 2) / Math.sqrt(2 * Math.PI))

const frame = 'border border-hairline bg-surface p-2 sm:p-4'

export default function FiguresPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1>Figures</h1>
      <section className="mt-8">
        <h2>Interval stack</h2>
        <div className={frame}>
          <IntervalStack
            intervals={intervals}
            truth={50}
            domain={[40, 60]}
            maxRows={20}
            rowHeight={10}
            title="Twenty 95% intervals around a true mean of 50"
            xLabel="Value"
          />
        </div>
      </section>
      <section className="mt-8">
        <h2>Histogram with a density curve</h2>
        <div className={frame}>
          <Histogram
            edges={edges}
            counts={counts}
            density={{ xs, ys }}
            title="200 values with the standard normal curve"
            xLabel="Value"
            curveLabel="Normal curve"
          />
        </div>
      </section>
      <section className="mt-8">
        <h2>Histogram of counts</h2>
        <div className={frame}>
          <Histogram edges={edges} counts={counts} showYAxis title="200 values, counts per bin" xLabel="Value" />
        </div>
      </section>
    </main>
  )
}
