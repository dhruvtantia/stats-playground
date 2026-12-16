import { describe, expect, it } from 'vitest'
import { canvasPlan } from './canvasPlan'

describe('canvasPlan', () => {
  it('draws everything the first time', () => expect(canvasPlan(null, 'k', 120)).toEqual({ clear: true, from: 0, to: 120 }))
  it('draws only the new points when the key is unchanged', () =>
    expect(canvasPlan({ key: 'k', drawn: 120 }, 'k', 1120)).toEqual({ clear: false, from: 120, to: 1120 }))
  it('draws nothing new when the count is unchanged', () =>
    expect(canvasPlan({ key: 'k', drawn: 50 }, 'k', 50)).toEqual({ clear: false, from: 50, to: 50 }))
  it('redraws everything when the key changes or the count goes down', () => {
    expect(canvasPlan({ key: 'k', drawn: 50 }, 'k2', 50)).toEqual({ clear: true, from: 0, to: 50 })
    expect(canvasPlan({ key: 'k', drawn: 50 }, 'k', 10)).toEqual({ clear: true, from: 0, to: 10 })
  })
  it('rejects a count that is not a whole number >= 0', () => {
    expect(() => canvasPlan(null, 'k', -1)).toThrow(RangeError)
    expect(() => canvasPlan(null, 'k', 2.5)).toThrow(RangeError)
  })
})
