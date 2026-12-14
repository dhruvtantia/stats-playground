import type { Metadata } from 'next'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function DevLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-5xl px-6 py-12">{children}</main>
}
