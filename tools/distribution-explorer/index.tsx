import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { ExplorerTool } from './ExplorerTool'

export default function DistributionExplorerTool({ title, summary }: ToolProps) {
  return <ExplorerTool title={title} summary={summary} explainer={<Explainer />} />
}
