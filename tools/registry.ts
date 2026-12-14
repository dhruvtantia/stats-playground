import type { ComponentType } from 'react'

export type ToolCategory = 'estimation' | 'distributions'
export type ToolStatus = 'live' | 'building' | 'planned'

/** Props every tool component receives from /lab/[slug]. */
export type ToolProps = { title: string; summary: string }

export type ToolEntry = {
  /** kebab-case, unique; the URL is /lab/<slug> */
  slug: string
  /** A question, ending with "?" (DESIGN_PLAN: title is a question, not a textbook heading) */
  title: string
  /** One sentence: what the visitor will see. Used as the promise line and the meta description. */
  summary: string
  category: ToolCategory
  status: ToolStatus
  /** Last meaningful change, YYYY-MM-DD. Used as sitemap lastModified. */
  date: string
  load: () => Promise<{ default: ComponentType<ToolProps> }>
}

export const categoryOrder: readonly ToolCategory[] = ['estimation', 'distributions']
export const categoryLabels: Record<ToolCategory, string> = { estimation: 'Estimation', distributions: 'Distributions' }
export const statusLabels: Record<ToolStatus, string> = { live: 'Live', building: 'Being built', planned: 'Planned' }

export const tools: readonly ToolEntry[] = [
  {
    slug: 'placeholder',
    title: 'What will the first tool show?',
    summary: 'A stand-in page that shows the tool layout until the confidence interval tool replaces it.',
    category: 'estimation',
    status: 'building',
    date: '2026-12-14',
    load: () => import('./placeholder'),
  },
]

export function getTool(slug: string): ToolEntry | undefined {
  return tools.find((t) => t.slug === slug)
}

export function toolsByCategory(): { category: ToolCategory; label: string; tools: ToolEntry[] }[] {
  return categoryOrder
    .map((category) => ({ category, label: categoryLabels[category], tools: tools.filter((t) => t.category === category) }))
    .filter((g) => g.tools.length > 0)
}
