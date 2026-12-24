import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { SiteFooter, SiteHeader } from '@/components/layout/SiteChrome'
import { ToastProvider } from '@/components/ui/Toast'
import { SITE_URL } from '@/lib/site'
import Analytics from '@/components/analytics/Analytics'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Delta V | Premium ECE/EEE Engineering Education for Indian Students',
  description: 'Master VLSI, ASIC, Embedded Systems, FPGA, RTOS, and Electric Vehicle powertrains. Build systems from scratch. An Orbital Research Lab initiative.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth" suppressHydrationWarning data-scroll-behavior="smooth">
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
