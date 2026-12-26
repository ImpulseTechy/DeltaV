import type { Branch } from '@/types/skills'

export const BRANCHES: { id: Branch; name: string; full: string }[] = [
  { id: 'ece', name: 'ECE', full: 'Electronics and Communication' },
  { id: 'eee', name: 'EEE', full: 'Electrical and Electronics' },
]

/** Remembers the student's choice in this browser. */
export const BRANCH_COOKIE = 'dv_branch'

export type BranchChoice = Branch | 'all'

const CHOICES: Record<string, BranchChoice> = {
  ece: 'ece', eee: 'eee', all: 'all',
  // The branches a student can pick in their profile (BRANCHES in lib/profile).
  electronics: 'ece', electrical: 'eee', other: 'all',
}

/** The first of these that names a branch: the address, then the saved choice, then the profile. */
export function chosenBranch(...values: unknown[]): BranchChoice {
  for (const value of values) {
    const key = typeof value === 'string' ? value.toLowerCase() : ''
    if (Object.hasOwn(CHOICES, key)) return CHOICES[key]
  }
  return 'all'
}
