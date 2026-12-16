import type { ToolProps } from '@/tools/registry'
import Explainer from './explainer.mdx'
import { MonteCarloTool } from './MonteCarloTool'

export default function MonteCarloToolPage({ title, summary }: ToolProps) {
  return <MonteCarloTool title={title} summary={summary} explainer={<Explainer />} />
}
