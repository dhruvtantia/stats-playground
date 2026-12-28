import Link from 'next/link'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'
import { Hero } from '@/components/home/Hero'
import { ToolDirectory } from '@/components/home/ToolDirectory'

const BUTTON =
  'inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border bg-surface px-4 text-ui font-medium text-ink hover:border-ink hover:bg-raised motion-safe:transition-colors motion-safe:duration-150'

// Home (DESIGN.md "Layout", D106, D107): the hero (title, promise, "Open the lab", the Galton board), then the
// tool directory. The confidence interval figure no longer runs here.
export default function Home() {
  return (
    <main>
      <Hero>
        <h1 id="hero-title" className="font-sans text-h2 font-semibold text-balance sm:text-display">
          Stats Playground
        </h1>
        <p className="prose-read mt-4 text-graphite">
          An interactive playground for statistics and probability. Change a number, watch the picture respond, then read
          what you saw.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/lab" className={BUTTON}>
            Open the lab
            <ArrowRightIcon weight="bold" aria-hidden="true" className="size-4" />
          </Link>
          <a href="#tools" className="inline-flex min-h-11 items-center text-ui text-ink underline underline-offset-2">
            See every tool
          </a>
        </div>
        <p className="mt-5 max-w-[46ch] text-small text-graphite">
          Each ball bounces left or right off 14 rows of pegs, and the pile becomes a binomial distribution. Move
          across the board, or drag on a phone, to tilt it.
        </p>
      </Hero>
      <ToolDirectory />
    </main>
  )
}
