'use client'

import { useId } from 'react'

export type CheckboxProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  /** Shown under the control, and linked by aria-describedby, only while disabled. Says why. */
  reason?: string
}

const CHECK = 'inline-flex min-h-11 cursor-pointer items-center gap-2 text-ui has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50'

export function Checkbox(props: CheckboxProps) {
  const reasonId = useId()
  const showReason = props.disabled && !!props.reason
  return (
    <div className="flex flex-col">
      <label className={CHECK}>
        <input
          type="checkbox"
          name={props.label.toLowerCase().replace(/\W+/g, '-')}
          checked={props.checked}
          disabled={props.disabled}
          aria-describedby={showReason ? reasonId : undefined}
          onChange={(e) => props.onChange(e.currentTarget.checked)}
          className="size-5 accent-control"
        />
        {props.label}
      </label>
      {showReason ? (
        <p id={reasonId} className="text-small text-graphite">
          {props.reason}
        </p>
      ) : null}
    </div>
  )
}
