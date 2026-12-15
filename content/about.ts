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

export type About = {
  /** The maker's name as shown on the site (footer: "Made by <name>."). */
  name: string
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
export const aboutLaunchReady = false

// Every personal fact is [PLACEHOLDER] until the maker supplies it (Q15, D61). Never replace one with a guess.
export const about: About = {
  name: '[PLACEHOLDER]',
  homeLine: '[PLACEHOLDER] One sentence for the home page: who made this site.',
  intro: ['[PLACEHOLDER] Two or three sentences in your own words: who you are and what draws you to statistics.'],
  reading: [
    {
      key: 'reading-1',
      title: '[PLACEHOLDER] Title of a book or paper',
      detail: '[PLACEHOLDER] Author and year, and one line on why it is worth reading.',
    },
  ],
  studied: [
    {
      key: 'course-1',
      title: '[PLACEHOLDER] Course name',
      detail: '[PLACEHOLDER] Where and when it was taught.',
    },
  ],
  links: [
    { key: 'resume', label: 'Resume (PDF)', href: '[PLACEHOLDER]' },
    { key: 'linkedin', label: 'LinkedIn', href: '[PLACEHOLDER]' },
    { key: 'github', label: 'GitHub', href: '[PLACEHOLDER]' },
    { key: 'email', label: 'Email', href: '[PLACEHOLDER]' },
  ],
}
