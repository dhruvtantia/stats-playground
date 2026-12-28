export type ReadoutItem = { label: string; value: string; className?: string }

export type ReadoutsProps = {
  /** The one or two numbers the page is about: large, side by side. */
  headline?: readonly ReadoutItem[]
  /** Everything else: a quiet grid. */
  items: readonly ReadoutItem[]
}

/** Live numbers under a figure (S2, D119). Every value keeps its `data-readout` hook and tabular figures. */
export function Readouts({ headline = [], items }: ReadoutsProps) {
  return (
    <div className="flex w-full flex-col gap-4">
      {headline.length > 0 ? (
        <dl data-slot="headline" className="flex flex-wrap gap-x-10 gap-y-3">
          {headline.map((r) => (
            <div key={r.label} data-readout={r.label}>
              <dt className="text-small text-graphite">{r.label}</dt>
              <dd className={`text-h3 font-semibold tabular-nums ${r.className ?? 'text-ink'}`}>{r.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
        {items.map((r) => (
          <div key={r.label} data-readout={r.label}>
            <dt className="text-small text-graphite">{r.label}</dt>
            <dd className={`text-ui font-medium tabular-nums ${r.className ?? 'text-ink'}`}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
