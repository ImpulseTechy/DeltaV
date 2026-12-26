'use client'

import { useLinkStatus } from 'next/link'
import { LoaderCircle } from 'lucide-react'

/** The arrow at the end of a link. It turns into a spinner when the next page takes a moment to open. */
export default function LinkArrow({ children, className = 'text-accent' }: { children: React.ReactNode; className?: string }) {
  const { pending } = useLinkStatus()
  return pending ? <LoaderCircle aria-hidden="true" className={`h-5 w-5 shrink-0 animate-spin ${className}`} /> : children
}
