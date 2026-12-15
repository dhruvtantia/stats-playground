import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

export const metadata: Metadata = { robots: { index: false, follow: false } }

// Component previews for development only (D10, D44): a production build serves the 404 page here.
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'production') notFound()
  return <main className="mx-auto max-w-5xl px-6 py-12">{children}</main>
}
