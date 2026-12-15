'use client'

import { useId, useState } from 'react'
import { WarningCircleIcon } from '@phosphor-icons/react'
import { parseIntegerInput } from '@/lib/controls/parseInteger'

export type NumberFieldProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number // default 1
  onChange: (value: number) => void
  description?: string
  disabled?: boolean
}

export function NumberField({ label, value, min, max, step = 1, onChange, description, disabled }: NumberFieldProps) {
  const id = useId()
  const descId = `${id}-desc`
  const errId = `${id}-err`
  const [draft, setDraft] = useState(String(value))
  const [error, setError] = useState<string | null>(null)
  const [prevValue, setPrevValue] = useState(value)
  if (value !== prevValue) {
    setPrevValue(value)
    setDraft(String(value))
    setError(null)
  }

  function commit() {
    const result = parseIntegerInput(draft, min, max)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(null)
    setDraft(String(result.value))
    if (result.value !== value) onChange(result.value)
  }

  function nudge(direction: 1 | -1) {
    const next = Math.min(max, Math.max(min, value + direction * step))
    setError(null)
    setDraft(String(next))
    if (next !== value) onChange(next)
  }

  const describedBy = [error ? errId : null, description ? descId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-small text-graphite">
        {label}
      </label>
      <input
        id={id}
        name={label.toLowerCase().replace(/\W+/g, '-')}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        value={draft}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          } else if (e.key === 'Escape') {
            setDraft(String(value))
            setError(null)
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            nudge(1)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            nudge(-1)
          }
        }}
        className="h-11 w-32 rounded-control border border-control-border bg-surface px-3 text-ui tabular-nums aria-invalid:border-missed-text disabled:cursor-not-allowed disabled:opacity-50 enabled:not-aria-invalid:hover:border-ink motion-safe:transition-colors motion-safe:duration-150"
      />
      {description ? (
        <p id={descId} className="text-small text-graphite">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errId} role="alert" className="flex items-center gap-1 text-small text-missed-text">
          <WarningCircleIcon weight="bold" aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
