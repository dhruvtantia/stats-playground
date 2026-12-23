import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Each tool stands alone: tools/<slug>/ never imports another tool's folder, and shared code (lib/, components/) never
 * imports a tool. So a change inside one tool's folder cannot reach another tool. What tools share lives in lib/ and
 * components/; a change there reaches every tool that uses it.
 */
const root = process.cwd()
const slugs = readdirSync(join(root, 'tools'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)

function sourceFiles(dir: string): string[] {
  return readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(ts|tsx|mdx)$/.test(f))
    .map((f) => join(dir, f))
}

/** The tool folder an import points into, or null. Covers `from '...'`, `import '...'` and `import('...')`. */
function toolsImported(file: string, source: string): string[] {
  return [...source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].flatMap(([, spec]) => {
    const path = spec.startsWith('@/') ? spec.slice(2) : spec.startsWith('.') ? relative(root, resolve(root, dirname(file), spec)) : ''
    const [top, slug] = path.split('/')
    return top === 'tools' && slugs.includes(slug) ? [slug] : []
  })
}

describe('tools are independent', () => {
  it('the import finder sees aliases, relative paths and dynamic imports', () => {
    const [a, b] = slugs
    const file = `tools/${a}/index.tsx`
    expect(toolsImported(file, `import { x } from '@/tools/${b}/model'`)).toEqual([b])
    expect(toolsImported(file, `import '../${b}/model'`)).toEqual([b])
    expect(toolsImported(file, `const m = import('../${b}')`)).toEqual([b])
    expect(toolsImported(file, `import { x } from '@/lib/stats/rng'`)).toEqual([])
  })

  it.each(slugs)('%s imports no other tool', (slug) => {
    const files = sourceFiles(`tools/${slug}`)
    expect(files.length).toBeGreaterThan(0)
    for (const f of files) expect(toolsImported(f, readFileSync(join(root, f), 'utf8')).filter((s) => s !== slug), f).toEqual([])
  })

  it('shared code imports no tool', () => {
    for (const f of [...sourceFiles('lib'), ...sourceFiles('components')]) expect(toolsImported(f, readFileSync(join(root, f), 'utf8')), f).toEqual([])
  })
})
