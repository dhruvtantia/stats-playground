import Link from 'next/link'

// Only routes that exist (D44). Order: Lab, Projects, About (D34).
export const siteLinks = [
  { href: '/lab', label: 'Lab' },
  { href: '/projects', label: 'Projects' },
  { href: '/about', label: 'About' },
] as const

export function SiteNav() {
  return (
    <header className="border-b border-hairline">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 sm:px-6">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center rounded-control px-2 text-ui font-semibold">
          Stats Playground
        </Link>
        <ul className="flex items-center gap-1">
          {siteLinks.map((l) => (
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
