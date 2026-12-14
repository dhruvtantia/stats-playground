import Link from 'next/link'
import { about } from '@/content/about'
import { siteLinks } from './SiteNav'

export function Footer() {
  return (
    <footer className="mt-24 border-t border-hairline">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-small text-graphite sm:px-6">
        <p>Made by {about.name}.</p>
        <nav aria-label="Footer">
          <ul className="flex items-center gap-1">
            {siteLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center rounded-control px-2 hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
