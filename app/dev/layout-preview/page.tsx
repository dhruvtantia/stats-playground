import type { Metadata } from 'next'
import { ToolLayout } from '@/components/layout/ToolLayout'

export const metadata: Metadata = { title: 'Layout preview' }

const box = 'inline-flex min-h-11 items-center rounded-control border border-control-border bg-surface px-3 text-small'
const h2 = 'font-sans text-h3 font-semibold'

export default function LayoutPreviewPage() {
  return (
    <ToolLayout
      title="What does 95% confidence actually promise?"
      promise="Draw many samples, build an interval from each, and count how often the intervals capture the true mean."
      controls={
        <>
          <div className={box}>Sample size n</div>
          <div className={box}>Confidence level</div>
          <div className={box}>Play</div>
        </>
      }
      assumptions={
        <>
          <div className={box}>Population size N</div>
          <div className={box}>With or without replacement</div>
          <div className={box}>Interval type</div>
          <div className={box}>Seed</div>
        </>
      }
      figure={<div className="flex h-64 items-center justify-center text-small text-graphite">Figure</div>}
      readouts={
        <>
          <span>Captured 0 of 0</span>
          <span>Observed 0.0%</span>
          <span>Promised 95%</span>
        </>
      }
      prose={
        <>
          <h2 className={h2}>What you are seeing</h2>
          <p className="mt-4">
            This section is a placeholder for the explanation of the figure. The written explanation, in plain words and
            tied to what the visitor just did, goes here and is written in step B4. For now the text only shows how wide
            the reading column is and how it sits under the figure and the live numbers above it.
          </p>
        </>
      }
      callouts={
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-misreading-fill p-4">
            <p className="text-small font-semibold">Common misreading</p>
            <p className="mt-1">Callout slot. The component arrives in A9.</p>
          </div>
          <div className="bg-correct-fill p-4">
            <p className="text-small font-semibold">Correct reading</p>
            <p className="mt-1">Callout slot. The component arrives in A9.</p>
          </div>
        </div>
      }
      math={
        <>
          <h2 className={h2}>The math</h2>
          <p className="mt-4">Math slot. KaTeX arrives in A9.</p>
        </>
      }
      tryThis={
        <>
          <h2 className={h2}>Try this</h2>
          <ul className="mt-4 list-disc space-y-2 pl-6">
            <li>Change the sample size and watch the interval widths.</li>
            <li>Switch the confidence level to 99%.</li>
            <li>Add 1,000 samples and compare observed with promised.</li>
          </ul>
        </>
      }
    />
  )
}
