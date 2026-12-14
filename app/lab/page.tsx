import type { Metadata } from 'next'
import { RuledList } from '@/components/layout/RuledList'
import { statusLabels, toolsByCategory } from '@/tools/registry'

export const metadata: Metadata = { title: 'Lab', description: 'Every interactive statistics tool on the site, grouped by topic.' }

export default function LabPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-sans text-h2 font-semibold">Lab</h1>
      <p className="prose-read mt-3 text-graphite">Every tool on the site, grouped by topic. Each one lets you change a number and watch the picture respond.</p>
      {toolsByCategory().map((g) => (
        <section key={g.category} aria-labelledby={`category-${g.category}`} className="mt-12">
          <h2 id={`category-${g.category}`} className="font-sans text-h3 font-semibold">{g.label}</h2>
          <RuledList
            className="mt-4"
            rows={g.tools.map((t) => ({ key: t.slug, href: `/lab/${t.slug}`, title: t.title, detail: t.summary, meta: statusLabels[t.status] }))}
          />
        </section>
      ))}
    </main>
  )
}
