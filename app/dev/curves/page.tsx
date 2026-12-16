import type { Metadata } from 'next'
import { CurvesDemo } from './CurvesDemo'

export const metadata: Metadata = { title: 'Curves, points and contours' }

export default function CurvesPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1>Curves, points and contours</h1>
      <CurvesDemo />
    </main>
  )
}
