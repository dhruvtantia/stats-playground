import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTool, tools } from '@/tools/registry'

// An unknown slug is rendered in full before the response starts, so notFound() answers HTTP 404 instead of
// a 200 with the not-found page (D37's soft 404). dynamicParams is not allowed with cacheComponents (J1, D99).
export const ensureStatic = 'navigation'

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: PageProps<'/lab/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const tool = getTool(slug)
  return tool ? { title: tool.title, description: tool.summary } : { title: 'Page not found' }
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
