import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { about, aboutLaunchReady } from '@/content/about'
import { containsPlaceholder, PLACEHOLDER } from '@/content/placeholder'
import { projects, projectsLaunchReady } from '@/content/projects'
import { statusLabels } from '@/tools/registry'

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Every string inside a value, at any depth. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

/** A usable href: an https:// URL, a mailto: address, or a file that exists in public/. */
function hrefProblem(href: string): string | null {
  if (href.startsWith('https://') || href.startsWith('mailto:')) return null
  if (href.startsWith('/')) return existsSync(join(process.cwd(), 'public', href)) ? null : `missing public${href}`
  return `not https://, mailto: or /file: ${href}`
}

describe('placeholder marker', () => {
  it('is the literal [PLACEHOLDER] and is found at any depth', () => {
    expect(PLACEHOLDER).toBe('[PLACEHOLDER]')
    expect(containsPlaceholder({ a: [{ b: 'x [PLACEHOLDER] y' }] })).toBe(true)
    expect(containsPlaceholder({ a: ['done'] })).toBe(false)
  })
})

describe('launch gate (E2): a page flagged launch-ready has no [PLACEHOLDER] left', () => {
  it.each([
    ['about', aboutLaunchReady, about],
    ['projects', projectsLaunchReady, projects],
  ] as const)('%s', (_name, ready, content) => {
    if (ready) expect(containsPlaceholder(content)).toBe(false)
  })
})

describe('about content', () => {
  it('has no empty text', () => {
    for (const s of strings(about)) expect(s.trim().length).toBeGreaterThan(0)
  })

  it('has at least one intro paragraph', () => {
    expect(about.intro.length).toBeGreaterThan(0)
  })

  it('row keys are unique within each list', () => {
    for (const list of [about.reading, about.studied]) {
      const keys = list.map((r) => r.key)
      expect(new Set(keys).size).toBe(keys.length)
    }
  })

  it('links are resume, LinkedIn, GitHub and email, in that order', () => {
    expect(about.links.map((l) => l.key)).toEqual(['resume', 'linkedin', 'github', 'email'])
  })

  it('portrait is an image file in public/ with alt text', () => {
    expect(about.portrait.src).toMatch(/^\/[a-z0-9-]+\.(svg|jpg|jpeg|png|webp)$/)
    expect(hrefProblem(about.portrait.src)).toBeNull()
    expect(about.portrait.alt.trim().length).toBeGreaterThan(0)
  })

  it('every href is the placeholder or usable (no dead links)', () => {
    const hrefs = [...about.links.map((l) => l.href), ...[...about.reading, ...about.studied].flatMap((r) => (r.href ? [r.href] : []))]
    for (const href of hrefs) if (href !== PLACEHOLDER) expect(hrefProblem(href)).toBeNull()
  })
})

describe('projects content', () => {
  it('lists the three projects from DESIGN_PLAN.md first', () => {
    expect(projects.slice(0, 3).map((p) => p.name)).toEqual(['p-insight', 'Sports analytics engine', 'Strategy backtesting engine'])
  })

  it('slugs are unique kebab-case', () => {
    for (const p of projects) expect(p.slug).toMatch(KEBAB)
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
  })

  it('every project has a name, a summary and a known status', () => {
    for (const p of projects) {
      expect(p.name.trim().length).toBeGreaterThan(0)
      expect(p.summary.trim().length).toBeGreaterThan(0)
      expect(Object.keys(statusLabels)).toContain(p.status)
    }
  })

  it('a link, when present, is a full https:// URL', () => {
    for (const p of projects) if (p.href !== undefined) expect(p.href).toMatch(/^https:\/\/\S+$/)
  })
})
