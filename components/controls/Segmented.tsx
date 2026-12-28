'use client'

import { useId } from 'react'

export type SegmentedOption<T extends string | number> = { value: T; label: string }

export type SegmentedProps<T extends string | number> = {
  label: string
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  /** Shown under the control, and linked by aria-describedby, only while disabled. Says why. */
  disabledReason?: string
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled,
  disabledReason,
}: SegmentedProps<T>) {
  const name = useId()
  const reasonId = `${name}-reason`
  const showReason = disabled && !!disabledReason
  return (
    <fieldset disabled={disabled} aria-describedby={showReason ? reasonId : undefined} className="min-w-0">
      <legend className="text-small text-graphite">{label}</legend>
      <div className="mt-1 inline-flex flex-wrap rounded-control border border-control-border bg-surface p-0.5">
        {options.map((o) => (
          <label
            key={String(o.value)}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[4px] px-3 text-ui text-ink has-[:checked]:bg-control has-[:checked]:font-semibold has-[:checked]:text-surface has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-control has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 not-has-[:checked]:not-has-[:disabled]:hover:bg-raised motion-safe:transition-colors motion-safe:duration-150"
          >
            <input
              type="radio"
              name={name}
              value={String(o.value)}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
      {showReason ? (
        <p id={reasonId} className="mt-1 text-small text-graphite">
          {disabledReason}
        </p>
      ) : null}
    </fieldset>
  )
}
