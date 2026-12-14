'use client'

import { useState } from 'react'
import { NumberField } from '@/components/controls/NumberField'
import { PlaybackBar } from '@/components/controls/PlaybackBar'
import { Segmented } from '@/components/controls/Segmented'
import { Slider } from '@/components/controls/Slider'
import { usePlayback } from '@/lib/hooks/usePlayback'

const SECTION = 'mt-10 border-t border-hairline pt-6'
const H2 = 'font-sans text-h3 font-semibold'
const CHECK = 'inline-flex min-h-11 items-center gap-2'

export function ControlsDemo() {
  const [n, setN] = useState(30)
  const [level, setLevel] = useState(95)
  const [popN, setPopN] = useState(1000)
  const [infinite, setInfinite] = useState(false)
  const [sampling, setSampling] = useState('without')
  const [simulateReduced, setSimulateReduced] = useState(false)
  const [samples, setSamples] = useState(0)

  const playback = usePlayback({
    onAdvance: (k) => setSamples((s) => s + k),
    speed: 50,
    limit: 2000,
    reducedMotion: simulateReduced ? true : undefined,
  })

  return (
    <>
      <section className={SECTION}>
        <h2 className={H2}>Slider</h2>
        <Slider label="Sample size n" value={n} min={2} max={500} onChange={setN} />
      </section>
      <section className={SECTION}>
        <h2 className={H2}>Segmented</h2>
        <Segmented
          label="Confidence level"
          options={[80, 90, 95, 99].map((v) => ({ value: v, label: `${v}%` }))}
          value={level}
          onChange={setLevel}
        />
      </section>
      <section className={SECTION}>
        <h2 className={H2}>NumberField</h2>
        <NumberField
          label="Population size N"
          value={popN}
          min={2}
          max={100000}
          onChange={setPopN}
          description="Whole number from 2 to 100,000."
        />
      </section>
      <section className={SECTION}>
        <h2 className={H2}>Disabled with a reason</h2>
        <label className={CHECK}>
          <input
            type="checkbox"
            checked={infinite}
            onChange={(e) => setInfinite(e.currentTarget.checked)}
            className="size-5 accent-control"
          />
          Treat population as infinite
        </label>
        <Segmented
          label="Sampling"
          options={[
            { value: 'with', label: 'With replacement' },
            { value: 'without', label: 'Without replacement' },
          ]}
          value={sampling}
          onChange={setSampling}
          disabled={infinite}
          disabledReason="Only matters when the population is finite."
        />
      </section>
      <section className={SECTION}>
        <h2 className={H2}>Playback</h2>
        <PlaybackBar
          playing={playback.playing}
          onPlayPause={playback.toggle}
          onStep={playback.step}
          onReset={() => {
            playback.reset()
            setSamples(0)
          }}
        />
        <label className={CHECK}>
          <input
            type="checkbox"
            checked={simulateReduced}
            onChange={(e) => setSimulateReduced(e.currentTarget.checked)}
            className="size-5 accent-control"
          />
          Simulate reduced motion
        </label>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>State</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-sans tabular-nums">
          <dt>n</dt>
          <dd data-testid="state-n">{n}</dd>
          <dt>Confidence level</dt>
          <dd data-testid="state-level">{level}</dd>
          <dt>Population size N</dt>
          <dd data-testid="state-N">{popN}</dd>
          <dt>Sampling</dt>
          <dd data-testid="state-sampling">{sampling}</dd>
          <dt>Samples added</dt>
          <dd data-testid="state-total">{samples}</dd>
          <dt>Playing</dt>
          <dd data-testid="state-playing">{String(playback.playing)}</dd>
          <dt>Reduced motion</dt>
          <dd data-testid="state-reduced">{String(playback.reducedMotion)}</dd>
        </dl>
      </section>
    </>
  )
}
