'use client'

import { useId, useState, type ReactNode } from 'react'
import { CaretDownIcon } from '@phosphor-icons/react'

/**
 * Second row of the controls strip. Below 768px it is collapsed behind a disclosure button
 * (D26: n, level and Play stay visible; everything else lives here). From 768px up it is always open.
 */
export function AssumptionsPanel({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div className="mt-4 border-t border-hairline pt-4 md:flex md:items-start md:gap-6 lg:block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        data-testid="assumptions-toggle"
        className="-mx-2 inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-ui font-medium underline-offset-2 hover:underline md:hidden"
      >
        <CaretDownIcon weight="bold" aria-hidden="true" className={`size-4 ${open ? 'rotate-180' : ''}`} />
        Assumptions
      </button>
      <p aria-hidden="true" className="hidden min-h-11 items-center text-small text-graphite md:flex">
        Assumptions
      </p>
      <div
        id={panelId}
        role="group"
        aria-label="Assumptions"
        data-slot="assumptions"
        className={`${open ? 'flex' : 'hidden'} mt-2 flex-wrap items-end gap-x-6 gap-y-4 md:mt-0 md:flex lg:flex-col lg:items-stretch`}
      >
        {children}
      </div>
    </div>
  )
}
