import type { MDXComponents } from 'mdx/types'
import { Callout, CalloutPair } from '@/components/content/Callout'
import { InlineMath, MathBlock } from '@/components/content/MathBlock'

const components: MDXComponents = {
  h2: (props) => <h2 className="mt-12 font-sans text-h3 font-semibold first:mt-0" {...props} />,
  h3: (props) => <h3 className="mt-8 font-sans text-body font-semibold" {...props} />,
  p: (props) => <p className="mt-4" {...props} />,
  ul: (props) => <ul className="mt-4 list-disc space-y-2 pl-6" {...props} />,
  ol: (props) => <ol className="mt-4 list-decimal space-y-2 pl-6" {...props} />,
  a: (props) => <a className="underline decoration-graphite underline-offset-2 hover:decoration-ink" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  Callout,
  CalloutPair,
  MathBlock,
  InlineMath,
}

export function useMDXComponents(): MDXComponents {
  return components
}
