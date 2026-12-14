import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { palette } from './tokens'

const css = readFileSync(fileURLToPath(new URL('../../app/globals.css', import.meta.url)), 'utf8')

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)

describe('globals.css mirrors the palette', () => {
  it.each(Object.entries(palette))('token %s', (name, hex) => {
    const re = new RegExp(`--${kebab(name)}:\\s*${hex};`, 'i')
    expect(re.test(css), `--${kebab(name)} should be ${hex} in app/globals.css`).toBe(true)
  })
})
