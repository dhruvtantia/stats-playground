import type { Metadata } from 'next'
import { ControlsDemo } from './ControlsDemo'

export const metadata: Metadata = { title: 'Controls' }

export default function ControlsPage() {
  return (
    <>
      <h1 className="font-sans text-h2 font-semibold">Controls</h1>
      <ControlsDemo />
    </>
  )
}
