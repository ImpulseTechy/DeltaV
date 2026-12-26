'use client'

import Link from 'next/link'
import { BRANCH_COOKIE, type BranchChoice } from '@/lib/roadmaps/branch'

interface BranchLinkProps {
  branch: BranchChoice
  current?: boolean
  className?: string
  children: React.ReactNode
}

/**
 * Opens the roadmaps for one branch, and remembers it for the next visit.
 * The page is loaded before the click, so it opens at once. That copy is kept for a few minutes:
 * after a change to what it shows (progress, sign-in), call router.refresh().
 */
export default function BranchLink({ branch, current, className, children }: BranchLinkProps) {
  return (
    <Link
      href={`/roadmaps?branch=${branch}`}
      prefetch
      aria-current={current ? 'true' : undefined}
      onClick={() => { document.cookie = `${BRANCH_COOKIE}=${branch}; path=/; max-age=31536000; samesite=lax` }}
      className={className}
    >
      {children}
    </Link>
  )
}
