import 'katex/dist/katex.min.css'
import { renderTex } from '@/lib/content/renderTex'

export function MathBlock({ tex }: { tex: string }) {
  return <div className="my-6 overflow-x-auto overflow-y-hidden py-1" dangerouslySetInnerHTML={{ __html: renderTex(tex, true) }} />
}

export function InlineMath({ tex }: { tex: string }) {
  return <span dangerouslySetInnerHTML={{ __html: renderTex(tex, false) }} />
}
