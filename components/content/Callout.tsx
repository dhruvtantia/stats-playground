import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react/dist/ssr'

export type CalloutKind = 'misreading' | 'correct'

const KINDS = {
  misreading: {
    label: 'Common misreading',
    fill: 'bg-misreading-fill',
    border: 'border-missed-text',
    iconColour: 'text-missed-text',
    Icon: WarningCircleIcon,
  },
  correct: {
    label: 'Correct reading',
    fill: 'bg-correct-fill',
    border: 'border-captured',
    iconColour: 'text-captured',
    Icon: CheckCircleIcon,
  },
} as const

export function Callout({ kind, children }: { kind: CalloutKind; children: React.ReactNode }) {
  const { label, fill, border, iconColour, Icon } = KINDS[kind]
  return (
    <aside data-callout={kind} aria-label={label} className={`border-l-4 ${border} ${fill} p-4`}>
      <p className={`flex items-center gap-2 font-sans text-small font-semibold ${iconColour}`}>
        <Icon weight="bold" aria-hidden="true" className="size-5 shrink-0" />
        <span className="text-ink">{label}</span>
      </p>
      <div className="mt-2 font-serif text-body text-ink [&>p+p]:mt-3">{children}</div>
    </aside>
  )
}

export function CalloutPair({ children }: { children: React.ReactNode }) {
  return <div className="my-6 grid gap-4 sm:grid-cols-2">{children}</div>
}
