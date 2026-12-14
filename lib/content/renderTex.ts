import katex from 'katex'

/** TeX to HTML + MathML on the server. Throws on bad TeX, so a typo fails the build instead of showing a red error box. */
export function renderTex(tex: string, display: boolean): string {
  return katex.renderToString(tex, { displayMode: display, throwOnError: true, output: 'htmlAndMathml', strict: 'error' })
}
