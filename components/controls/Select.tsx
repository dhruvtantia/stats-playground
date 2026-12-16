'use client'

import { useId } from 'react'

export type SelectOption<T extends string> = { value: T; label: string }

export type SelectProps<T extends string> = {
  label: string
  options: readonly SelectOption<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
}

/** A labelled native select: Graphite outline, 44px tall, colour-only hover (D39, D67). */
export function Select<T extends string>({ label, options, value, onChange, disabled }: SelectProps<T>) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-small text-graphite">
        {label}
      </label>
      <select
        id={id}
        name={label.toLowerCase().replace(/\W+/g, '-')}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.currentTarget.value as T)}
        className="min-h-11 rounded-control border border-control-border bg-surface px-3 text-ui text-ink enabled:hover:border-ink disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors motion-safe:duration-150"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
