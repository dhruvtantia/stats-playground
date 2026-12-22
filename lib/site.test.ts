import { describe, expect, it } from 'vitest'
import { MAKER } from '@/lib/site'

describe('MAKER (footer attribution, D108; redirect target, M3)', () => {
  it('has a name', () => {
    expect(MAKER.name.trim().length).toBeGreaterThan(0)
  })

  it('url is a full https:// origin with no path and no trailing slash (the redirects append to it)', () => {
    expect(MAKER.url).toMatch(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/)
  })
})
