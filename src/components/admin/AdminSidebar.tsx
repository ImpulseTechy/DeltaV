'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  ClipboardList, 
  Bell, 
  Users, 
  CreditCard, 
  Award, 
  Globe,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { clsx } from 'clsx'
import { createClient } from '@/lib/supabase/client'
import { useCallback, useState } from 'react'
import { useEscape } from '@/lib/hooks/useEscape'
import { useToast } from '@/components/ui/Toast'
import Logo from '@/components/ui/Logo'
import ThemeToggle from '@/components/ui/ThemeToggle'

const NAV_LINKS = [
  { name: 'Overview', href: '/admin', icon: LayoutDashboard },
  { name: 'Courses', href: '/admin/courses', icon: BookOpen },
  { name: 'Cohorts', href: '/admin/cohorts', icon: Calendar },
  { name: 'Workshop Bookings', href: '/admin/workshop-bookings', icon: ClipboardList },
  { name: 'Course Waitlist', href: '/admin/waitlist', icon: Bell },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Payments', href: '/admin/payments', icon: CreditCard },
  { name: 'Certificates', href: '/admin/certificates', icon: Award },
  { name: 'View Website', href: '/', icon: Globe },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast(error.message, 'error')
    } else {
      router.push('/')
      router.refresh()
    }
  }

  const closeSidebar = useCallback(() => setIsOpen(false), [])
  useEscape(isOpen, closeSidebar)

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-bg-deep border-b border-border">
        <div className="flex items-center gap-2">
          <Link href="/admin" className="font-display font-bold text-2xl tracking-wide text-text-primary flex items-center gap-2">
            <Logo className="h-6" /> DELTA V
          </Link>
          <span className="bg-orange text-black text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            ADMIN
          </span>
        </div>
        <button onClick={() => setIsOpen(true)} aria-label="Open menu" aria-expanded={isOpen} className="text-text-primary p-1">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <div className={clsx(
        "fixed inset-y-0 left-0 z-50 w-64 bg-bg-deep border-r border-border flex flex-col transform transition-[transform,visibility] duration-300 lg:translate-x-0 lg:visible",
        isOpen ? "translate-x-0" : "-translate-x-full invisible"
      )}>
        <div className="p-6 flex items-center justify-between lg:justify-start gap-2 border-b border-border lg:border-none">
          <div className="flex items-center gap-2">
            <Link href="/admin" className="font-display font-bold text-2xl tracking-wide text-text-primary flex items-center gap-2">
              <Logo className="h-6" /> DELTA V
            </Link>
            <span className="bg-orange text-black text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              ADMIN
            </span>
          </div>
          <button onClick={closeSidebar} className="lg:hidden text-text-secondary" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon
              const isActive = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(`${link.href}/`))
              return (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={closeSidebar}
                    className={clsx(
                      "flex items-center gap-3 px-6 py-3 text-sm transition-colors",
                      isActive 
                        ? "bg-orange-dim border-l-4 border-accent text-text-primary font-medium" 
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary border-l-4 border-transparent"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {link.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 p-4 border-t border-border">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-2 py-2 text-sm text-text-secondary hover:text-red-500 transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
          <ThemeToggle />
        </div>
      </div>
    </>
  )
}
