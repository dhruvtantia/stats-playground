import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTool, tools } from '@/tools/registry'

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: PageProps<'/lab/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const tool = getTool(slug)
  return tool ? { title: tool.title, description: tool.summary } : {}
}

export default async function ToolPage({ params }: PageProps<'/lab/[slug]'>) {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) notFound()
  const { default: Tool } = await tool.load()
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Tool title={tool.title} summary={tool.summary} />
    </main>
  )
}
