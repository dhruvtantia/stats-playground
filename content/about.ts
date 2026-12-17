export type AboutRow = {
  /** Unique within its list */
  key: string
  title: string
  /** One line under the title. */
  detail?: string
  /** Full https:// URL. Leave it out when there is none: the row then has no link. */
  href?: string
}

export type AboutLink = {
  key: 'resume' | 'linkedin' | 'github' | 'email'
  label: string
  /** '/resume.pdf' (the file goes in public/), an https:// URL, or 'mailto:<address>'. '[PLACEHOLDER]' shows the label with no link. */
  href: string
}

export type AboutPortrait = {
  /** A file in public/: '/portrait.svg' (the placeholder) or the real photo, e.g. '/portrait.jpg'. Shown at 192 x 240 px (4:5). */
  src: string
  /** What the picture shows. For the real photo, the maker's name. */
  alt: string
}

export type About = {
  /** The maker's name as shown on the site (footer: "Made by <name>."). */
  name: string
  /** Shown under the page title. To use a real photo: add public/portrait.jpg and change this one line (docs/steps/E2b.md). */
  portrait: AboutPortrait
  /** One sentence for the home page: who made the site, in the maker's words. */
  homeLine: string
  /** First person, the maker's own words; one string per paragraph. */
  intro: readonly string[]
  /** Books and papers. */
  reading: readonly AboutRow[]
  /** Courses, each with a link when there is one. */
  studied: readonly AboutRow[]
  links: readonly AboutLink[]
}

/** Set to true only when no [PLACEHOLDER] is left in this file (content/content.test.ts enforces it; E2 launch gate). */
export const aboutLaunchReady = true

// Drafted 15 Dec 2026 from the maker's resume and personal brand playbook (Q15); email and resume PDF approved for publishing 15 Dec 2026.
export const about: About = {
  name: 'Dhruv Tantia',
  portrait: { src: '/portrait.svg', alt: 'Placeholder where a photo of Dhruv Tantia will go' },
  homeLine: 'Made by Dhruv Tantia, a statistics and risk graduate who would rather show you the distribution than quote you the average.',
  intro: [
    "I'm Dhruv. I studied statistics and financial risk management at the University of Waterloo, then spent three work terms watching institutions price risk from the inside: pricing models at Gore Mutual, loss reserve forecasts at Reinsurance Management Associates, and credit rating models at Canada Life.",
    'The lesson that stuck with me: the expensive mistakes are rarely bad arithmetic. They come from trusting an average and ignoring the spread around it. A 95% interval gets read as a 95% chance. One lucky sample gets treated like a law of nature.',
    'I built this site because these ideas are easier to see than to read about. Change a number, draw a thousand samples, and the picture makes the argument for you. Away from the screen I play poker (expected value with worse lighting), keep a daily chess streak alive, and watch Barça with more hope than the data supports.',
  ],
  reading: [
    {
      key: 'journal-club',
      title: 'Journal Club',
      detail: 'New statistics papers, boiled down to what they actually found.',
    },
    {
      key: 'naval',
      title: 'Naval Ravikant',
      detail: 'Short, compressed thinking on building things.',
    },
    {
      key: 'simons-dimon',
      title: 'Jim Simons and Jamie Dimon',
      detail: 'How people who did it at scale think about edge, business and risk.',
    },
  ],
  studied: [
    {
      key: 'degree',
      title: 'Honours Mathematics: Statistics, and Financial Analysis and Risk Management',
      detail: 'University of Waterloo, finished December 2025.',
    },
    {
      key: 'regression',
      title: 'Regression, GLMs and time series',
      detail: 'The tools behind every pricing and reserving model I have worked on.',
    },
    {
      key: 'probability',
      title: 'Advanced probability and Monte Carlo simulation',
      detail: 'Where most of the ideas on this site come from.',
    },
    {
      key: 'risk',
      title: 'Portfolio risk analytics, derivatives and financial modelling',
      detail: 'The risk side that p-insight is built on.',
    },
    {
      key: 'cfa',
      title: 'CFA Program',
      detail: 'Passed Level I; registered for Level II.',
    },
  ],
  links: [
    { key: 'resume', label: 'Resume (PDF)', href: '/resume.pdf' },
    { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/dhruv-tantia-670475204' },
    { key: 'github', label: 'GitHub', href: 'https://github.com/dhruvtantia' },
    { key: 'email', label: 'Email', href: 'mailto:dhruvtantia6@gmail.com' },
  ],
}
