import { describe, expect, it } from 'vitest'
import { parseIntegerInput } from './parseInteger'

describe('parseIntegerInput', () => {
  it.each([
    ['30', 2, 500, 30],
    [' 30 ', 2, 500, 30],
    ['007', 2, 500, 7],
    ['1,000', 2, 100000, 1000],
    ['100 000', 2, 100000, 100000],
    ['2', 2, 500, 2],
    ['500', 2, 500, 500],
    ['-3', -5, 5, -3],
  ])('accepts %j in [%d, %d] as %d', (raw, min, max, value) => {
    expect(parseIntegerInput(raw, min, max)).toEqual({ ok: true, value })
  })

  it.each([
    ['', 'Enter a number.'],
    ['   ', 'Enter a number.'],
    ['3.5', 'Enter a whole number.'],
    ['abc', 'Enter a whole number.'],
    ['1e3', 'Enter a whole number.'],
    ['30x', 'Enter a whole number.'],
    ['--3', 'Enter a whole number.'],
    ['1', 'Enter a number from 2 to 500.'],
    ['501', 'Enter a number from 2 to 500.'],
    ['99999999999999999999', 'Enter a number from 2 to 500.'],
  ])('rejects %j with the message %j', (raw, error) => {
    expect(parseIntegerInput(raw, 2, 500)).toEqual({ ok: false, error })
  })

  it('formats large bounds with thousands separators', () => {
    expect(parseIntegerInput('100001', 2, 100000)).toEqual({ ok: false, error: 'Enter a number from 2 to 100,000.' })
  })
})
