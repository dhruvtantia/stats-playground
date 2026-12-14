import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { CiTool } from './CiTool'

export default function ConfidenceIntervalsTool({ title, summary }: ToolProps) {
  return <CiTool title={title} summary={summary} explainer={<Explainer />} />
}
