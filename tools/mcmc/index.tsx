import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { McmcTool } from './McmcTool'

export default function McmcToolPage({ title, summary }: ToolProps) {
  return <McmcTool title={title} summary={summary} explainer={<Explainer />} />
}
