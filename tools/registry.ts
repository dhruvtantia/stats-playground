import type { ComponentType } from 'react'

export type ToolCategory = 'estimation' | 'distributions' | 'testing' | 'simulation' | 'fitting'
export type ToolStatus = 'live' | 'building' | 'planned'

/** Props every tool component receives from /lab/[slug]. */
export type ToolProps = { title: string; summary: string }

export type ToolEntry = {
  /** kebab-case, unique; the URL is /lab/<slug> */
  slug: string
  /** A question, ending with "?" (DESIGN_PLAN: title is a question, not a textbook heading) */
  title: string
  /** Short name of the topic, sentence case, no question mark: the home page directory's row title (D107). */
  name: string
  /** One line for the home page directory: a full sentence ending with ".", at most 64 characters (D107). */
  blurb: string
  /** One sentence: what the visitor will see. Used as the promise line and the meta description. */
  summary: string
  category: ToolCategory
  status: ToolStatus
  /** Last meaningful change, YYYY-MM-DD. Used as sitemap lastModified. */
  date: string
  load: () => Promise<{ default: ComponentType<ToolProps> }>
}

export const categoryOrder: readonly ToolCategory[] = ['estimation', 'distributions', 'testing', 'simulation', 'fitting']
export const categoryLabels: Record<ToolCategory, string> = {
  estimation: 'Estimation',
  distributions: 'Distributions',
  testing: 'Hypothesis testing',
  simulation: 'Simulation',
  fitting: 'Fitting models',
}
export const statusLabels: Record<ToolStatus, string> = { live: 'Live', building: 'Being built', planned: 'Planned' }

export const tools: readonly ToolEntry[] = [
  {
    slug: 'confidence-intervals',
    title: 'What does a 95% confidence interval promise?',
    name: 'Confidence intervals',
    blurb: 'What 95% confidence promises, one sample at a time.',
    summary: 'Draw sample after sample from a population you set, and count how many of the intervals capture the true mean.',
    category: 'estimation',
    status: 'live',
    date: '2026-12-14',
    load: () => import('./confidence-intervals'),
  },
  {
    slug: 'central-limit-theorem',
    title: 'When does the mean of a sample look normal?',
    name: 'Central limit theorem',
    blurb: 'Why the means of samples pile up into a normal curve.',
    summary: 'Draw many samples from a population you choose, plot their means, and compare that histogram with the normal curve the central limit theorem predicts.',
    category: 'distributions',
    status: 'live',
    date: '2026-12-14',
    load: () => import('./central-limit-theorem'),
  },
  {
    slug: 'distribution-explorer',
    title: 'What do the parameters of a distribution do to its shape?',
    name: 'Distribution explorer',
    blurb: 'Move the parameters of eleven distributions.',
    summary: 'Pick a distribution, move its parameters, and drag the ends of a shaded interval to read the probability inside it.',
    category: 'distributions',
    status: 'live',
    date: '2026-12-16',
    load: () => import('./distribution-explorer'),
  },
  {
    slug: 'power-and-sample-size',
    title: 'How many observations does a study need?',
    name: 'Power and sample size',
    blurb: 'How many observations a t test needs to find an effect.',
    summary: 'Set the effect you are looking for and the sample size, and see how often a t test would detect it, and the n that reaches the power you want.',
    category: 'testing',
    status: 'live',
    date: '2026-12-16',
    load: () => import('./power-and-sample-size'),
  },
  {
    slug: 'monte-carlo',
    title: 'How can random darts measure an area?',
    name: 'Monte Carlo',
    blurb: 'Measure an area by throwing random darts at it.',
    summary: 'Throw random points at a box around a curve, and watch the share that lands under it settle on the area, with an error that shrinks as one over the square root of the number of points.',
    category: 'simulation',
    status: 'live',
    date: '2026-12-16',
    load: () => import('./monte-carlo'),
  },
  {
    slug: 'mcmc',
    title: 'How do you sample from a distribution you cannot draw from directly?',
    name: 'Markov chain Monte Carlo',
    blurb: 'Sample a distribution by a random walk over it.',
    summary: 'Watch a Markov chain walk over a two-dimensional distribution, taking or refusing one random step at a time, until the places it has been trace out the distribution.',
    category: 'simulation',
    status: 'live',
    date: '2026-12-16',
    load: () => import('./mcmc'),
  },
  {
    slug: 'gradient-descent',
    title: 'How does gradient descent find the bottom of a loss?',
    name: 'Gradient descent',
    blurb: 'Race three optimisers down to the bottom of a loss.',
    summary: 'Race gradient descent, momentum and Adam downhill over the contours of a loss, and see how the learning rate decides whether each one creeps, zigzags or flies off.',
    category: 'fitting',
    status: 'live',
    date: '2026-12-16',
    load: () => import('./gradient-descent'),
  },
  {
    slug: 'bias-variance',
    title: 'Why does a model that fits its data perfectly predict badly?',
    name: 'Bias and variance',
    blurb: 'Watch a model overfit as its degree rises.',
    summary: 'Fit polynomials of rising degree to noisy points, and watch the training error fall while the error on new data falls and then climbs, as bias gives way to variance.',
    category: 'fitting',
    status: 'live',
    date: '2026-12-16',
    load: () => import('./bias-variance'),
  },
]

export function getTool(slug: string): ToolEntry | undefined {
  return tools.find((t) => t.slug === slug)
}

export function toolsByCategory(): { category: ToolCategory; label: string; tools: ToolEntry[] }[] {
  return categoryOrder
    .map((category) => ({ category, label: categoryLabels[category], tools: tools.filter((t) => t.category === category) }))
    .filter((g) => g.tools.length > 0)
}
