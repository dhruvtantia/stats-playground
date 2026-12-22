import { describe, expect, it } from 'vitest'
import { containsPlaceholder, PLACEHOLDER } from '@/content/placeholder'

describe('placeholder marker', () => {
  it('is the literal [PLACEHOLDER] and is found at any depth', () => {
    expect(PLACEHOLDER).toBe('[PLACEHOLDER]')
    expect(containsPlaceholder({ a: [{ b: 'x [PLACEHOLDER] y' }] })).toBe(true)
    expect(containsPlaceholder({ a: ['done'] })).toBe(false)
  })
})
