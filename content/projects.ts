import type { ToolStatus } from '@/tools/registry'

/** Same three statuses, and the same labels, as the Lab (`statusLabels` in tools/registry.ts). */
export type ProjectStatus = ToolStatus

export type Project = {
  /** kebab-case, unique */
  slug: string
  /** The project's name as it should appear, sentence case. */
  name: string
  /** One sentence: what it does. */
  summary: string
  status: ProjectStatus
  /** Full https:// URL of the project or its repository. Leave it out when there is none: the row then has no link. */
  href?: string
}

/** Set to true only when no [PLACEHOLDER] is left in this file (content/content.test.ts enforces it; E2 launch gate). */
export const projectsLaunchReady = false

// Names and statuses from DESIGN_PLAN.md ("Pages"). Summaries and links: [PLACEHOLDER] until supplied (Q15, D61).
export const projects: readonly Project[] = [
  {
    slug: 'p-insight',
    name: 'p-insight',
    summary: '[PLACEHOLDER] One sentence on what it does.',
    status: 'building',
  },
  {
    slug: 'sports-analytics-engine',
    name: 'Sports analytics engine',
    summary: '[PLACEHOLDER] One sentence on what it does.',
    status: 'building',
  },
  {
    slug: 'strategy-backtesting-engine',
    name: 'Strategy backtesting engine',
    summary: '[PLACEHOLDER] One sentence on what it does.',
    status: 'building',
  },
]
