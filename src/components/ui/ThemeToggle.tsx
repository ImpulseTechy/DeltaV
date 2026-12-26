'use client'

import { Moon, Sun } from 'lucide-react'
import { toggleTheme } from '@/lib/theme'

/** Switches between dark and light. Both labels are in the page and CSS shows the right one, so it needs no state. */
export default function ThemeToggle() {
  return (
    <button
      type="button"
      data-theme-toggle
      onClick={toggleTheme}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary"
    >
      <span title="Light mode" className="light:hidden"><Sun aria-hidden="true" className="h-5 w-5" /><span className="sr-only">Switch to light mode</span></span>
      <span title="Dark mode" className="hidden light:block"><Moon aria-hidden="true" className="h-5 w-5" /><span className="sr-only">Switch to dark mode</span></span>
    </button>
  )
}
