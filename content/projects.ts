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
export const projectsLaunchReady = true

// Names and statuses from DESIGN_PLAN.md ("Pages"). Summaries drafted 15 Dec 2026 from the maker's playbook (Q15, D61).
export const projects: readonly Project[] = [
  {
    slug: 'p-insight',
    name: 'p-insight',
    summary: 'Portfolio analytics for Indian equity investors: upload your holdings and see your risk (VaR, CVaR), your allocation, and how diversified you really are.',
    status: 'building',
    href: 'https://github.com/dhruvtantia/P-insight-Beta-version',
  },
  {
    slug: 'sports-analytics-engine',
    name: 'Sports analytics engine',
    summary: 'Machine learning models that predict NBA and soccer results. The sport is the hook; the method is the point.',
    status: 'building',
  },
  {
    slug: 'strategy-backtesting-engine',
    name: 'Strategy backtesting engine',
    summary: 'Backtests NIFTY 50 options strategies built on open interest and volume, with a close eye on the overfitting that fools most retail backtests.',
    status: 'building',
  },
]
