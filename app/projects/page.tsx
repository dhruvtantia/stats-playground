import type { Metadata } from 'next'
import { RuledList } from '@/components/layout/RuledList'
import { projects } from '@/content/projects'
import { statusLabels } from '@/tools/registry'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Software projects outside the Lab, each with one line on what it does and its status.',
}

export default function ProjectsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-sans text-h2 font-semibold">Projects</h1>
      <p className="prose-read mt-3 text-graphite">Projects outside the Lab, with one line on each and where it stands.</p>
      <RuledList
        className="mt-8"
        rows={projects.map((p) => ({ key: p.slug, title: p.name, detail: p.summary, meta: statusLabels[p.status], href: p.href }))}
      />
    </main>
  )
}
