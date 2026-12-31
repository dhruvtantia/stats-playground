// Reads numbers a visitor typed or pasted (T1, D120). Nothing is dropped or guessed: an entry that is not a number is
// named in the error, and a comma always separates, so "1,234" is two values.

export const MIN_VALUES = 2
export const MAX_VALUES = 2000
/** Largest size accepted, so sums of squares stay far from the limits of a double. */
export const MAX_ABS = 1e12

export type ParsedNumbers = { ok: true; values: number[] } | { ok: false; error: string }

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i
const SHOWN = 20

/** The value written in one entry, or null when it is not a plain number (or not a finite one). No size limit here. */
function read(raw: string): number | null {
  const s = raw.trim().replace(/^\u2212/, '-')
  if (!NUMBER.test(s)) return null
  return Number(s) + 0 // + 0 turns -0 into 0
}

/** One number: "12", "-3.5", ".5", "1e3", with a hyphen or a minus sign. null when it is not a number or beyond MAX_ABS. */
export function parseNumber(raw: string): number | null {
  const v = read(raw)
  return v === null || Math.abs(v) > MAX_ABS ? null : v
}

/** A sample: entries separated by spaces, commas, semicolons, tabs or new lines. */
export function parseNumbers(text: string): ParsedNumbers {
  const entries = text.split(/[\s,;]+/).filter((e) => e !== '')
  if (entries.length === 0) return { ok: false, error: 'Enter at least 2 values.' }

  const numbers = entries.map(read)
  const bad = numbers.flatMap((v, i) => (v === null ? [i] : []))
  if (bad.length > 0) {
    const name = `Entry ${bad[0] + 1}, ${quote(entries[bad[0]])}, is not a number`
    const others = bad.length - 1
    if (others === 0) return { ok: false, error: `${name}. Remove it or correct it.` }
    const rest = others === 1 ? 'neither is 1 other entry' : `neither are ${others.toLocaleString('en-US')} other entries`
    return { ok: false, error: `${name}, and ${rest}. Remove them or correct them.` }
  }

  const values = numbers as number[]
  const big = values.findIndex((v) => Math.abs(v) > MAX_ABS)
  if (big >= 0) {
    const limit = MAX_ABS.toLocaleString('en-US')
    return { ok: false, error: `Entry ${big + 1}, ${quote(entries[big])}, is too large. Use values between −${limit} and ${limit}.` }
  }
  if (values.length < MIN_VALUES) return { ok: false, error: 'Enter at least 2 values. One value says nothing about spread.' }
  if (values.length > MAX_VALUES) {
    return {
      ok: false,
      error: `That is ${values.length.toLocaleString('en-US')} values. The most this page takes is ${MAX_VALUES.toLocaleString('en-US')}.`,
    }
  }
  return { ok: true, values }
}

function quote(entry: string): string {
  return `"${entry.length > SHOWN ? `${entry.slice(0, SHOWN)}…` : entry}"`
}
