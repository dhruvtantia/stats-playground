import Link from 'next/link'
import { MAKER } from '@/lib/site'

// Footer (D108): "Created by <name>", the name linking to the personal site (MAKER.url in lib/site.ts), where About,
// Projects and the resume now live (M3, D109).
export const footerLinks = [{ href: '/lab', label: 'Lab' }] as const

export function Footer() {
  return (
    <footer className="mt-24 border-t border-hairline">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-small text-graphite sm:px-6">
        <p data-testid="footer-maker">
          Created by{' '}
          <a href={MAKER.url} className="inline-flex min-h-11 items-center text-ink underline underline-offset-2">
            {MAKER.name}
          </a>
        </p>
        <nav aria-label="Footer">
          <ul className="flex items-center gap-1">
            {footerLinks.map((l) => (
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
