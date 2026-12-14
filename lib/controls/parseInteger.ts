export type ParseResult = { ok: true; value: number } | { ok: false; error: string }

const fmt = (n: number) => n.toLocaleString('en-US')

export function parseIntegerInput(raw: string, min: number, max: number): ParseResult {
  const cleaned = raw.trim().replace(/[,\s]/g, '')
  if (cleaned === '') return { ok: false, error: 'Enter a number.' }
  if (!/^-?\d+$/.test(cleaned)) return { ok: false, error: 'Enter a whole number.' }
  const value = Number(cleaned)
  if (value < min || value > max) {
    return { ok: false, error: `Enter a number from ${fmt(min)} to ${fmt(max)}.` }
  }
  return { ok: true, value }
}
