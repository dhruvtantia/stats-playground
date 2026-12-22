/** Base URL for the sitemap and robots.txt. The vercel.app URL until a domain is chosen (Q11). No trailing slash. */
export const SITE_URL = 'https://stats-playground-woad.vercel.app'

/**
 * The maker, for the footer line "Created by <name>" (D108). `url` is the personal site (M2, Q18): the footer links
 * there, and next.config.ts redirects /about, /projects and /resume.pdf there (M3). Full https:// URL, no trailing slash.
 */
export const MAKER = { name: 'Dhruv Tantia', url: 'https://personal-site-omega-six-40.vercel.app' } as const
