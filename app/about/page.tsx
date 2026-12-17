import type { Metadata } from 'next'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { RuledList } from '@/components/layout/RuledList'
import { about } from '@/content/about'
import { PLACEHOLDER } from '@/content/placeholder'
import { projects } from '@/content/projects'
import { statusLabels } from '@/tools/registry'

export const metadata: Metadata = {
  title: 'About',
  description: 'Who made Stats Playground: what they are building, reading and studying, and how to get in touch.',
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="font-sans text-h3 font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function AboutPage() {
  const building = projects.filter((p) => p.status === 'building')
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {/* Reading mode: Newsreader 18px, line-height 1.65, 62ch column (DESIGN_PLAN "About page"). */}
      <div className="prose-read">
        <h1 className="font-sans text-h2 font-semibold">About</h1>
        <Image
          src={about.portrait.src}
          alt={about.portrait.alt}
          width={192}
          height={240}
          loading="eager"
          className="mt-6 block h-60 w-48 border border-hairline bg-surface object-cover"
        />
        {about.intro.map((paragraph, i) => (
          <p key={i} className="mt-4">{paragraph}</p>
        ))}

        {building.length > 0 && (
          <Section id="about-building" title="What I'm building">
            <RuledList
              className="mt-4 font-sans"
              rows={building.map((p) => ({ key: p.slug, title: p.name, detail: p.summary, meta: statusLabels[p.status], href: p.href }))}
            />
          </Section>
        )}

        <Section id="about-reading" title="What I read">
          <RuledList className="mt-4 font-sans" rows={about.reading} />
        </Section>

        <Section id="about-studied" title="What I've studied">
          <RuledList className="mt-4 font-sans" rows={about.studied} />
        </Section>

        <Section id="about-links" title="Resume and links">
          <ul className="mt-4 flex flex-wrap gap-x-6 font-sans text-ui">
            {about.links.map((l) => (
              <li key={l.key}>
                {l.href === PLACEHOLDER ? (
                  <span className="inline-flex min-h-11 items-center gap-1">
                    {l.label} <span className="text-graphite">{PLACEHOLDER}</span>
                  </span>
                ) : (
                  <a href={l.href} className="inline-flex min-h-11 items-center underline underline-offset-2">
                    {l.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </main>
  )
}
