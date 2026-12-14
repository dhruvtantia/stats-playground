import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { CltTool } from './CltTool'

export default function CentralLimitTheoremTool({ title, summary }: ToolProps) {
  return <CltTool title={title} summary={summary} explainer={<Explainer />} />
}
