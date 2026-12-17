import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { BiasVarianceTool } from './BiasVarianceTool'

export default function BiasVarianceToolPage({ title, summary }: ToolProps) {
  return <BiasVarianceTool title={title} summary={summary} explainer={<Explainer />} />
}
