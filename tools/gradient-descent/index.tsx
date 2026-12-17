import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { GradientDescentTool } from './GradientDescentTool'

export default function GradientDescentToolPage({ title, summary }: ToolProps) {
  return <GradientDescentTool title={title} summary={summary} explainer={<Explainer />} />
}
