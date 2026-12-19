import Link from 'next/link'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'
import { tools } from '@/tools/registry'

// Home page tool directory (L3, D107): every tool as a ruled row, name and one line, in registry order.
// Two columns of ruled rows from md, one column on a phone. Ruled rows, not cards (DESIGN.md "Lists").
export function ToolDirectory() {
  return (
    <section id="tools" aria-labelledby="tools-title" className="mx-auto w-full max-w-6xl scroll-mt-4 px-4 pt-12 sm:px-6">
      <h2 id="tools-title" className="font-sans text-h3 font-semibold">
        Tools
      </h2>
      <p className="mt-2 text-small text-graphite">
        Every tool, one line each. The{' '}
        <Link href="/lab" className="text-ink underline underline-offset-2">
          lab
        </Link>{' '}
        groups them by topic.
      </p>
      <ul data-testid="tool-directory" className="mt-6 grid border-t border-hairline md:grid-cols-2 md:gap-x-10">
        {tools.map((t) => (
          <li key={t.slug} className="border-b border-hairline">
            <Link
              href={`/lab/${t.slug}`}
              className="group -mx-2 flex min-h-11 items-center justify-between gap-4 rounded-control px-2 py-4 hover:bg-surface"
            >
              <span>
                <span className="font-sans text-ui font-medium underline-offset-2 group-hover:underline">{t.name}</span>
                <span className="mt-1 block text-small text-graphite">{t.blurb}</span>
              </span>
              <ArrowRightIcon weight="bold" aria-hidden="true" className="size-4 shrink-0 text-graphite group-hover:text-ink" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
