'use client'

import Link from 'next/link'
import { BRANCH_COOKIE, type BranchChoice } from '@/lib/roadmaps/branch'

interface BranchLinkProps {
  branch: BranchChoice
  current?: boolean
  className?: string
  children: React.ReactNode
}

/** Opens the roadmaps for one branch, and remembers it for the next visit. */
export default function BranchLink({ branch, current, className, children }: BranchLinkProps) {
  return (
    <Link
      href={`/roadmaps?branch=${branch}`}
      aria-current={current ? 'true' : undefined}
      onClick={() => { document.cookie = `${BRANCH_COOKIE}=${branch}; path=/; max-age=31536000; samesite=lax` }}
      className={className}
    >
      {children}
    </Link>
  )
}
