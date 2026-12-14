import Link from 'next/link'

export type RuledListRow = {
  key: string
  title: string
  /** Internal path or external URL. No href: the row renders with no anchor at all (never a dead link). */
  href?: string
  /** One line under the title, graphite. */
  detail?: string
  /** Right-hand column on sm+ (status, category, date), graphite, text-small. */
  meta?: string
}

export function RuledList({ rows, className }: { rows: readonly RuledListRow[]; className?: string }) {
  return (
    <ul className={`border-b border-hairline ${className ?? ''}`}>
      {rows.map((row) => {
        const body = (
          <div className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6">
            <div>
              <span className={`font-sans text-ui font-medium ${row.href ? 'underline-offset-2 group-hover:underline' : ''}`}>
                {row.title}
              </span>
              {row.detail && <span className="mt-1 block text-small text-graphite">{row.detail}</span>}
            </div>
            {row.meta && <span className="text-small text-graphite">{row.meta}</span>}
          </div>
        )
        return (
          <li key={row.key} className="border-t border-hairline">
            {row.href ? (
              <Link href={row.href} className="group -mx-2 block rounded-control px-2 hover:bg-surface">
                {body}
              </Link>
            ) : (
              body
            )}
          </li>
        )
      })}
    </ul>
  )
}
