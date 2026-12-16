import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { PowerTool } from './PowerTool'

export default function PowerAndSampleSizeTool({ title, summary }: ToolProps) {
  return <PowerTool title={title} summary={summary} explainer={<Explainer />} />
}
