import { contrastRatio } from '@/lib/design/contrast'
import { palette, textPairs, uiPairs, type PaletteName } from '@/lib/design/tokens'
import TabularDemo from './TabularDemo'

function label(fg: PaletteName, bg: PaletteName): string {
  if (textPairs.some(([f, b]) => f === fg && b === bg)) return 'text'
  if (uiPairs.some(([f, b]) => f === fg && b === bg)) return 'marks and borders'
  return 'decorative'
}

const sizes = [
  ['text-small', 'text-small', 14],
  ['text-ui', 'text-ui', 16],
  ['text-body', 'text-body', 18],
  ['text-h3', 'text-h3', 24],
  ['text-h2', 'text-h2', 36],
  ['text-display', 'text-display', 56],
] as const

const sentence = 'Confidence intervals: what 95% really means'
const sectionClass = 'border-t border-hairline pt-8 mt-12'

export default function TokensPage() {
  const names = Object.keys(palette) as PaletteName[]
  return (
    <>
      <h1 className="font-sans text-h2 font-semibold">Design tokens</h1>

      <section className="mt-8">
        <h2 className="text-h3 font-semibold">Colors</h2>
        <ul className="mt-6 space-y-4">
          {names.map((name) => (
            <li key={name} className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span
                className="size-12 shrink-0 border border-hairline"
                style={{ backgroundColor: palette[name] }}
                aria-hidden="true"
              />
              <span className="w-40 font-medium">{name}</span>
              <span className="w-24 tabular-nums">{palette[name]}</span>
              {(['paper', 'surface'] as const).map((bg) => (
                <span key={bg} className="text-small">
                  <span className="tabular-nums">
                    {contrastRatio(palette[name], palette[bg]).toFixed(2)}
                  </span>{' '}
                  on {bg}, <span className="text-graphite">{label(name, bg)}</span>
                </span>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section className={sectionClass}>
        <h2 className="text-h3 font-semibold">Type scale</h2>
        <div className="mt-6 space-y-6">
          {sizes.map(([name, cls, px]) => (
            <div key={name}>
              <p className="text-small text-graphite">
                {name}, {px}px
              </p>
              <p className={`${cls} font-sans`}>{sentence}</p>
              {name === 'text-body' && <p className={`${cls} font-serif`}>{sentence}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-h3 font-semibold">Reading</h2>
        <p className="prose-read mt-6">
          A confidence interval is produced by a method, not by a single result. If you repeated the
          sampling many times and built an interval from each sample in the same way, about 95% of
          those intervals would capture the true mean of the population. Any one interval either
          captured it or did not, and from the interval alone you cannot tell which. That is why the
          95% describes the method and its long run behaviour, and not the probability that this
          particular interval contains the mean. Wider samples give narrower intervals, but the
          promise stays the same: the method is right about 95 times in 100.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className="text-h3 font-semibold">Live numbers</h2>
        <div className="mt-6">
          <TabularDemo />
        </div>
      </section>
    </>
  )
}
