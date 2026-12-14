'use client'

import { useEffect, useState } from 'react'

const format = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function TabularDemo() {
  const [running, setRunning] = useState(false)
  const [value, setValue] = useState(12345.6)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setValue(10000 + Math.random() * 89999.9), 100)
    return () => clearInterval(id)
  }, [running])

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        className="min-h-11 px-4 rounded-control border border-control-border bg-surface text-ui"
      >
        {running ? 'Stop counting' : 'Start counting'}
      </button>
      <div>
        <p className="text-small text-graphite">Tabular figures (used for all live numbers)</p>
        <span data-testid="tabular" className="inline-block tabular-nums text-h3">
          {format(value)}
        </span>
      </div>
      <div>
        <p className="text-small text-graphite">Proportional figures, reading serif (for comparison)</p>
        <span data-testid="proportional" className="inline-block font-serif proportional-nums text-h3">
          {format(value)}
        </span>
      </div>
    </div>
  )
}
