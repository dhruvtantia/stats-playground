import type { Metadata } from 'next'
import { IBM_Plex_Sans, Newsreader } from 'next/font/google'
import './globals.css'
import { SiteNav } from '@/components/layout/SiteNav'
import { Footer } from '@/components/layout/Footer'
import { SITE_URL } from '@/lib/site'

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Stats Playground', template: '%s · Stats Playground' },
  description: 'Interactive statistics tools. Change a number and watch the picture respond.',
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: 'Stats Playground', type: 'website', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${plexSans.variable}`}>
      <body className="flex min-h-dvh flex-col bg-paper text-ink font-sans antialiased">
        <SiteNav />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  )
}
