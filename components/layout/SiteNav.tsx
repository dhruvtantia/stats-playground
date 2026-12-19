import Link from 'next/link'

// Main navigation: the tools only (D108). About and Projects stay reachable from the footer until the
// personal site is live (phase M), then they leave this site.
export const mainLinks = [{ href: '/lab', label: 'Lab' }] as const

export function SiteNav() {
  return (
    <header className="border-b border-hairline">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 sm:px-6">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center rounded-control px-2 text-ui font-semibold">
          Stats Playground
        </Link>
        <ul className="flex items-center gap-1">
          {mainLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center rounded-control px-2 text-ui text-graphite hover:text-ink">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
