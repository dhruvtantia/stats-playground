import { describe, expect, it } from 'vitest'
import { PLACEHOLDER } from '@/content/placeholder'
import { MAKER } from '@/lib/site'

describe('MAKER (footer attribution, D108)', () => {
  it('has a name', () => {
    expect(MAKER.name.trim().length).toBeGreaterThan(0)
  })

  it('url is the placeholder or a full https:// URL with no trailing slash', () => {
    if (MAKER.url !== PLACEHOLDER) expect(MAKER.url).toMatch(/^https:\/\/[^\s/]+(\/\S*[^/])?$/)
  })
})
