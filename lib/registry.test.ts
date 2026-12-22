import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { SITE_URL } from '@/lib/site'
import { categoryLabels, categoryOrder, getTool, statusLabels, tools, toolsByCategory } from '@/tools/registry'

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

describe('tool registry', () => {
  it('has at least one tool (Cache Components needs one static param for /lab/[slug])', () => {
    expect(tools.length).toBeGreaterThan(0)
  })

  it('slugs are unique', () => {
    const slugs = tools.map((t) => t.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it.each(tools.map((t) => [t.slug, t] as const))('%s: complete and well formed', (_slug, t) => {
    expect(t.slug).toMatch(KEBAB)
    expect(t.title.trim().length).toBeGreaterThan(0)
    expect(t.title.endsWith('?')).toBe(true) // titles are questions (DESIGN_PLAN)
    expect(t.summary.trim().length).toBeGreaterThan(0)
    expect(categoryOrder).toContain(t.category)
    expect(Object.keys(statusLabels)).toContain(t.status)
    expect(t.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(new Date(`${t.date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(t.date) // a real calendar date
    expect(typeof t.load).toBe('function')
  })

  it.each(tools.map((t) => [t.slug, t] as const))('%s: directory name and blurb (D107)', (_slug, t) => {
    expect(t.name.trim()).toBe(t.name)
    expect(t.name.length).toBeGreaterThan(0)
    expect(t.name.endsWith('?')).toBe(false)
    expect(t.name[0]).toBe(t.name[0].toUpperCase()) // sentence case starts with a capital
    expect(t.blurb.trim()).toBe(t.blurb)
    expect(t.blurb.endsWith('.')).toBe(true)
    expect(t.blurb.length).toBeLessThanOrEqual(64)
    expect(t.blurb[0]).toBe(t.blurb[0].toUpperCase())
  })

  it('directory names and blurbs are unique', () => {
    expect(new Set(tools.map((t) => t.name)).size).toBe(tools.length)
    expect(new Set(tools.map((t) => t.blurb)).size).toBe(tools.length)
  })

  it('categoryOrder lists every category exactly once', () => {
    expect([...categoryOrder].sort()).toEqual(Object.keys(categoryLabels).sort())
  })

  it('getTool finds a tool by slug and returns undefined for an unknown slug', () => {
    expect(getTool('confidence-intervals')?.slug).toBe('confidence-intervals')
    expect(getTool('central-limit-theorem')?.slug).toBe('central-limit-theorem')
    expect(getTool('distribution-explorer')?.slug).toBe('distribution-explorer')
    expect(getTool('power-and-sample-size')?.slug).toBe('power-and-sample-size')
    expect(getTool('monte-carlo')?.slug).toBe('monte-carlo')
    expect(getTool('mcmc')?.slug).toBe('mcmc')
    expect(getTool('gradient-descent')?.slug).toBe('gradient-descent')
    expect(getTool('bias-variance')?.slug).toBe('bias-variance')
    expect(getTool('placeholder')).toBeUndefined() // retired in B3 (D44)
    expect(getTool('nope')).toBeUndefined()
  })

  it('toolsByCategory follows categoryOrder, skips empty categories and loses no tool', () => {
    const groups = toolsByCategory()
    expect(groups.map((g) => g.category)).toEqual(categoryOrder.filter((c) => tools.some((t) => t.category === c)))
    expect(groups.flatMap((g) => g.tools.map((t) => t.slug)).sort()).toEqual(tools.map((t) => t.slug).sort())
    for (const g of groups) expect(g.label).toBe(categoryLabels[g.category])
  })
})

describe('sitemap and robots', () => {
  it('SITE_URL is the production URL with no trailing slash', () => {
    expect(SITE_URL).toBe('https://stats-playground-woad.vercel.app')
  })

  it('sitemap lists home, the lab and every tool, once each, on SITE_URL, and no /dev, /about or /projects pages', () => {
    const urls = sitemap().map((e) => e.url)
    expect(urls).toContain(`${SITE_URL}/`)
    expect(urls).toContain(`${SITE_URL}/lab`)
    expect(urls).not.toContain(`${SITE_URL}/projects`)
    expect(urls).not.toContain(`${SITE_URL}/about`)
    for (const t of tools) expect(urls).toContain(`${SITE_URL}/lab/${t.slug}`)
    expect(urls.every((u) => u.startsWith(SITE_URL))).toBe(true)
    expect(urls.some((u) => u.includes('/dev'))).toBe(false)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('robots.txt blocks /dev/ and points to the sitemap', () => {
    const r = robots()
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`)
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules]
    expect(rules.some((rule) => [rule.disallow].flat().includes('/dev/'))).toBe(true)
  })
})
