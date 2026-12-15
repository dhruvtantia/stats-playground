import { getTool, tools } from '@/tools/registry'
import { shareImage, shareImageSize, shareImageType } from '@/lib/og/shareImage'

export const alt = 'A Stats Playground tool: its question above rows of confidence intervals around a true mean.'
export const size = shareImageSize
export const contentType = shareImageType

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return shareImage(getTool(slug)?.title ?? 'Stats Playground')
}
