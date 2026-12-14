import { ToolLayout } from '@/components/layout/ToolLayout'
import type { ToolProps } from '@/tools/registry'

export default function PlaceholderTool({ title, summary }: ToolProps) {
  return (
    <ToolLayout
      title={title}
      promise={summary}
      controls={<p className="text-small text-graphite">Controls arrive with the confidence interval tool.</p>}
      assumptions={<p className="text-small text-graphite">Population, sampling and interval type go here.</p>}
      figure={<div className="flex h-64 items-center justify-center text-small text-graphite">The interval figure goes here.</div>}
      readouts={<p className="text-small text-graphite">Captured, missed and observed percentage go here.</p>}
    />
  )
}
