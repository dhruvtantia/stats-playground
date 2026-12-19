/** Base URL for the sitemap and robots.txt. The vercel.app URL until a domain is chosen (Q11). No trailing slash. */
export const SITE_URL = 'https://stats-playground-woad.vercel.app'

/**
 * The maker, for the footer line "Created by <name>" (D108). `url` is the personal site: '[PLACEHOLDER]' until the
 * user gives it (the name then shows as plain text, never a dead link), then a full https:// URL on this one line.
 */
export const MAKER = { name: 'Dhruv Tantia', url: '[PLACEHOLDER]' } as const
