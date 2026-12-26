'use client'

import React, { useCallback, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Logo from '@/components/ui/Logo'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { 
  LayoutDashboard, 
  BookOpen, 
  Award, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Search, Map,
  ShieldCheck 
} from 'lucide-react'
import { clsx } from 'clsx'
import { useEscape } from '@/lib/hooks/useEscape'

type SidebarProps = {
  role?: string
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const close = useCallback(() => setIsOpen(false), [])
  useEscape(isOpen, close)
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const links = [
    { name: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { name: 'My Courses', href: '/dashboard/courses', icon: BookOpen },
    { name: 'Certificates', href: '/dashboard/certificates', icon: Award },
    { name: 'Profile', href: '/dashboard/profile', icon: User },
    { name: 'Roadmaps', href: '/roadmaps', icon: Map },
    { name: 'All Courses', href: '/courses', icon: Search },
  ]

  if (role === 'admin') {
    links.push({ name: 'Admin', href: '/admin', icon: ShieldCheck })
  }

  // Rendered twice (mobile drawer + desktop); a JSX value, not a nested component, so it never remounts.
  const sidebarContent = (
    <div className="flex flex-col h-full bg-bg-deep border-r border-border">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link href="/" className="flex items-center gap-3 group" onClick={() => setIsOpen(false)}>
          <Logo className="h-6" />
          <span className="font-display text-text-primary text-lg tracking-[0.15em] font-semibold transition-colors group-hover:text-accent">
            DELTA V
          </span>
        </Link>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href))
          const Icon = link.icon
          return (
            <Link
              key={link.name}
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setIsOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg font-body text-[15px] transition-colors',
                isActive
                  ? 'bg-orange-dim border-l-[3px] border-accent text-text-primary pl-[9px]'
                  : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {link.name}
            </Link>
          )
        })}
      </nav>

      <div className="flex items-center gap-2 p-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg font-body text-[15px] text-text-secondary hover:bg-bg-secondary hover:text-red-500 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          Log Out
        </button>
        <ThemeToggle />
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-bg-deep border-b border-border flex items-center justify-between px-4 z-40">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-accent text-xl font-bold">Δ</span>
          <span className="text-text-primary font-display font-semibold tracking-wider text-lg">DELTA V</span>
        </Link>
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          className="text-text-primary p-2 hover:bg-bg-secondary rounded-md transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={clsx(
          'lg:hidden fixed inset-0 z-30 transition-[opacity,visibility] duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 invisible'
        )}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
        <div
          className={clsx(
            'absolute inset-y-0 left-0 w-64 bg-bg-deep transform transition-transform duration-300 ease-in-out',
            isOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="pt-16 h-full">
            {sidebarContent}
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block fixed inset-y-0 left-0 w-[240px] z-30">
        {sidebarContent}
      </div>
    </>
  )
}
