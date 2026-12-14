import { describe, expect, it } from 'vitest'
import { renderTex } from './renderTex'

const CI = String.raw`\bar{x} \pm z_{1-\alpha/2}\,\sigma/\sqrt{n}`

describe('renderTex', () => {
  it('renders display math as HTML plus MathML', () => {
    const html = renderTex(CI, true)
    expect(html).toContain('class="katex-display"')
    expect(html).toContain('<math')
    expect(html).toContain('class="katex-html"')
  })
  it('renders inline math without the display wrapper', () => {
    const html = renderTex(String.raw`\bar{x}`, false)
    expect(html).toContain('class="katex"')
    expect(html).not.toContain('katex-display')
  })
  it('throws on malformed TeX instead of printing an error box', () => {
    expect(() => renderTex(String.raw`\frac{1}{`, true)).toThrow()
    expect(() => renderTex(String.raw`\notacommand`, true)).toThrow()
  })
})
