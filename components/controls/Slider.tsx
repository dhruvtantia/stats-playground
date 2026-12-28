'use client'

import { useId } from 'react'

export type SliderProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number // default 1
  onChange: (value: number) => void
  format?: (value: number) => string // default v => v.toLocaleString('en-US')
  description?: string
  disabled?: boolean
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => v.toLocaleString('en-US'),
  description,
  disabled,
}: SliderProps) {
  const id = useId()
  const descId = `${id}-desc`
  return (
    <div className="flex w-full min-w-48 flex-col gap-1 sm:w-64 lg:w-full">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-small text-graphite">
          {label}
        </label>
        <output htmlFor={id} className="font-sans text-ui font-medium tabular-nums text-ink">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        aria-describedby={description ? descId : undefined}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
        className="h-11 w-full cursor-pointer accent-control disabled:cursor-not-allowed disabled:opacity-50"
      />
      {description ? (
        <p id={descId} className="text-small text-graphite">
          {description}
        </p>
      ) : null}
    </div>
  )
}
