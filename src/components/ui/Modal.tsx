'use client'

import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'
import { useEscape } from '@/lib/hooks/useEscape'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface ModalProps {
  /** Read out by screen readers when the modal opens. */
  label: string
  onClose: () => void
  /** Slide-over panel on the right instead of a centred box. Clicking beside it closes it. */
  drawer?: boolean
  /** False while closing would lose something, such as a payment being confirmed. */
  dismissible?: boolean
  /** True while another window, such as the Razorpay checkout, is open on top and owns the keyboard. */
  suspended?: boolean
  className?: string
  children: React.ReactNode
}

/** Keeps keyboard focus inside while open, closes with Escape, and returns focus afterwards. */
export default function Modal({
  label, onClose, drawer = false, dismissible = true, suspended = false, className, children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEscape(dismissible && !suspended, onClose)

  useEffect(() => {
    const opener = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  // On opening, and whenever the focused control disappears, move focus into the panel.
  useEffect(() => {
    const panel = panelRef.current
    if (!suspended && panel && !panel.contains(document.activeElement)) panel.focus()
  })

  useEffect(() => {
    if (suspended) return
    const keepFocusInside = (e: KeyboardEvent) => {
      const panel = panelRef.current
      if (e.key !== 'Tab' || !panel) return
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      let target: HTMLElement | undefined
      if (!panel.contains(active)) target = e.shiftKey ? last : first
      else if (e.shiftKey && (active === first || active === panel)) target = last
      else if (!e.shiftKey && (active === last || items.length === 0)) target = first
      else return
      e.preventDefault()
      target?.focus()
    }
    document.addEventListener('keydown', keepFocusInside)
    return () => document.removeEventListener('keydown', keepFocusInside)
  }, [suspended])

  // Rendered at the end of <body> so no parent's stacking order can put the page on top of it.
  return createPortal(
    <div
      className={clsx('fixed inset-0 z-[100] flex bg-black/60', drawer ? 'justify-end' : 'overflow-y-auto p-4')}
      onMouseDown={(e) => {
        if (drawer && dismissible && e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={clsx(
          'relative w-full bg-bg-secondary border-border shadow-2xl outline-none',
          drawer ? 'h-full max-w-md overflow-y-auto border-l' : 'm-auto rounded-xl border',
          className
        )}
      >
        {children}
      </div>
    </div>,
    document.body
  )
}
