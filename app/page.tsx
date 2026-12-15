import Link from 'next/link'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'
import { HomeFigure } from '@/components/home/HomeFigure'
import { RuledList } from '@/components/layout/RuledList'
import { about } from '@/content/about'
import { statusLabels, tools } from '@/tools/registry'

const BUTTON =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink hover:border-ink hover:bg-paper motion-safe:transition-colors motion-safe:duration-150'

// Home (DESIGN.md "Layout"): the live figure, the title and promise with "Open the lab", the ruled tool index, who made it.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <HomeFigure />
      <div className="mt-10 max-w-[62ch]">
        <h1 className="font-sans text-h2 font-semibold sm:text-display">Stats Playground</h1>
        <p className="prose-read mt-4 text-graphite">
          Interactive statistics tools: change a number, watch the picture respond, then read what you saw.
        </p>
        <Link href="/lab" className={`${BUTTON} mt-6`}>
          Open the lab
          <ArrowRightIcon weight="bold" aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <section aria-labelledby="home-tools" className="mt-16">
        <h2 id="home-tools" className="font-sans text-h3 font-semibold">Tools</h2>
        <RuledList
          className="mt-4"
          rows={tools.map((t) => ({ key: t.slug, href: `/lab/${t.slug}`, title: t.title, detail: t.summary, meta: statusLabels[t.status] }))}
        />
      </section>
      <p data-testid="home-maker" className="prose-read mt-12 text-graphite">
        {about.homeLine}{' '}
        <Link href="/about" className="text-ink underline underline-offset-2">
          More on the About page
        </Link>
        .
      </p>
    </main>
  )
}
