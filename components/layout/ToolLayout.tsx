import type { ReactNode } from 'react'
import { AssumptionsPanel } from './AssumptionsPanel'

export type ToolLayoutProps = {
  /** A question, not a textbook heading. Rendered as the page h1. */
  title: string
  /** One sentence on what the visitor will see. */
  promise: string
  /** Primary controls row: always visible (sample size, level, playback). */
  controls: ReactNode
  /** Second row: population, replacement, interval type, seed. Collapsible on phone. Omit if the tool has none. */
  assumptions?: ReactNode
  /** The figure. Placed on the surface panel. */
  figure: ReactNode
  /** Live numbers under the axes. */
  readouts: ReactNode
  /** Lower sections. ToolLayout adds no headings to these: the content brings its own. */
  prose?: ReactNode
  callouts?: ReactNode
  math?: ReactNode
  tryThis?: ReactNode
}

export function ToolLayout({
  title,
  promise,
  controls,
  assumptions,
  figure,
  readouts,
  prose,
  callouts,
  math,
  tryThis,
}: ToolLayoutProps) {
  return (
    <article className="flex flex-col">
      <header>
        <h1 data-slot="title" className="font-sans text-h3 font-semibold sm:text-h2">
          {title}
        </h1>
        <p data-slot="promise" className="mt-2 max-w-[80ch] text-ui text-graphite">
          {promise}
        </p>
      </header>
      <div className="mt-6 grid gap-6 lg:grid-cols-[21rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <section aria-label="Controls">
          <div data-slot="controls" className="flex flex-wrap items-end gap-x-6 gap-y-4 lg:flex-col lg:items-stretch">
            {controls}
          </div>
          {assumptions ? <AssumptionsPanel>{assumptions}</AssumptionsPanel> : null}
        </section>
        <div className="min-w-0">
          <figure data-slot="figure" className="rounded-panel border border-hairline bg-surface p-2 sm:p-4">
            {figure}
          </figure>
          <div data-slot="readouts" className="mt-4 flex flex-wrap gap-x-8 gap-y-3 font-sans tabular-nums">
            {readouts}
          </div>
        </div>
      </div>
      <div className="mt-16 flex flex-col gap-12">
        {prose ? (
          <section data-slot="prose" className="prose-read">
            {prose}
          </section>
        ) : null}
        {callouts ? (
          <section data-slot="callouts" className="w-full max-w-3xl">
            {callouts}
          </section>
        ) : null}
        {math ? (
          <section data-slot="math" className="prose-read">
            {math}
          </section>
        ) : null}
        {tryThis ? (
          <section data-slot="try-this" className="prose-read">
            {tryThis}
          </section>
        ) : null}
      </div>
    </article>
  )
}
