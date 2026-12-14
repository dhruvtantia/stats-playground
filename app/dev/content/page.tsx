import type { Metadata } from 'next'
import { Callout, CalloutPair } from '@/components/content/Callout'
import { InlineMath, MathBlock } from '@/components/content/MathBlock'
import Explainer from '@/tools/confidence-intervals/explainer.mdx'

export const metadata: Metadata = { title: 'Content' }

export default function ContentPreviewPage() {
  return (
    <div>
      <h1 className="font-sans text-h2 font-semibold">Content</h1>

      <section className="mt-12 border-t border-hairline pt-8">
        <h2 className="font-sans text-h3 font-semibold">Callouts</h2>
        <CalloutPair>
          <Callout kind="misreading">95% of the data lies inside the interval.</Callout>
          <Callout kind="correct">The interval is about the mean. The spread of the data is a different quantity.</Callout>
        </CalloutPair>
      </section>

      <section className="mt-12 border-t border-hairline pt-8">
        <h2 className="font-sans text-h3 font-semibold">Math</h2>
        <p className="prose-read">
          The sample mean <InlineMath tex="\bar{x}" /> estimates <InlineMath tex="\mu" />.
        </p>
        <MathBlock tex={String.raw`\bar{x} \pm z_{1-\alpha/2}\,\sigma/\sqrt{n}`} />
      </section>

      <section className="mt-12 border-t border-hairline pt-8">
        <h2 className="font-sans text-h3 font-semibold">Explainer from MDX</h2>
        <div data-testid="explainer" className="prose-read">
          <Explainer />
        </div>
      </section>
    </div>
  )
}
