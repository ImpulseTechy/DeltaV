import type { Metadata } from 'next'
import { Barlow_Condensed, DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { SiteFooter, SiteHeader } from '@/components/layout/SiteChrome'
import { ToastProvider } from '@/components/ui/Toast'
import { SITE_URL } from '@/lib/site'
import { THEME_SCRIPT } from '@/lib/theme'
import Analytics from '@/components/analytics/Analytics'

// Downloaded when the site is built and served from our own address, so text never waits for Google's servers.
const display = Barlow_Condensed({ weight: ['600', '700'], subsets: ['latin'], variable: '--barlow-condensed' })
const body = DM_Sans({ subsets: ['latin'], variable: '--dm-sans' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--jetbrains-mono', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Delta V | Hands-on Learning for ECE and EEE Students',
  description: 'Free career roadmaps, a virtual electrical lab and college workshops for ECE and EEE students in India. An Orbital Research Lab brand.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} h-full scroll-smooth`} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg-primary text-text-primary font-body antialiased">
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1300] focus:bg-orange focus:text-black focus:px-4 focus:py-2 focus:rounded-md">
          Skip to content
        </a>
        <ToastProvider>
          <SiteHeader><Navbar /></SiteHeader>
          <main id="content" tabIndex={-1} className="flex-grow w-full outline-none">
            {children}
          </main>
          <SiteFooter><Footer /></SiteFooter>
        </ToastProvider>
        <Analytics />
      </body>
    </html>
  )
}
