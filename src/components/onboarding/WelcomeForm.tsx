'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/client'
import { safeNextPath } from '@/lib/auth/redirect'
import { BRANCHES, YEARS } from '@/lib/profile'
import { BRANCH_COOKIE, chosenBranch } from '@/lib/roadmaps/branch'
import type { Picks } from '@/lib/roadmaps/picks'

interface WelcomeFormProps {
  userId: string
  /** Where the student was going before signing in. */
  next?: string
  initial: { year: string; branch: string }
  /** What we suggest for each branch. */
  picks: Record<string, Picks>
  tips: Record<string, string>
}

const names = (items: { title: string }[]) => items.map((item) => item.title).join(', ')

/** Two optional questions after the first sign-in. The suggestions appear as soon as they are answered. */
export default function WelcomeForm({ userId, next, initial, picks, tips }: WelcomeFormProps) {
  const router = useRouter()
  const [year, setYear] = useState(initial.year)
  const [branch, setBranch] = useState(initial.branch)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const picked = Object.hasOwn(picks, branch) ? picks[branch] : null

  /** `onboarded` stops this page from opening again, also after "Skip". */
  const finish = async (fields: { year?: string; branch?: string }, fallback: string) => {
    setSaving(true)
    setError(null)
    const { error: saveError } = await createClient().from('profiles').upsert({ id: userId, ...fields, onboarded: true })
    if (saveError) {
      console.error('Could not save the profile:', saveError)
      setError('Could not save your answers. Please try again.')
      setSaving(false)
      return
    }
    if (fields.branch) document.cookie = `${BRANCH_COOKIE}=${chosenBranch(fields.branch)}; path=/; max-age=31536000; samesite=lax`
    router.push(safeNextPath(next, fallback))
    router.refresh()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    finish({ ...(year && { year }), ...(branch && { branch }) }, '/roadmaps')
  }

  const dropdown = (id: string, label: string, options: string[], value: string, onChange: (value: string) => void) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-body text-sm font-medium text-text-primary">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={saving}
        className="w-full rounded-md border border-border bg-bg-tertiary px-3 py-3 font-body text-base text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50"
      >
        <option value="">Choose</option>
        {/* A saved answer that is no longer in the list stays selectable. */}
        {(value && !options.includes(value) ? [value, ...options] : options).map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-12 pb-24">
      <h1 className="font-display text-4xl font-semibold leading-tight text-text-primary">Get roadmaps picked for you</h1>
      <p className="mt-3 font-body text-[17px] leading-relaxed text-text-body">
        Two quick answers, and we suggest the jobs and first skills that fit you best.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {dropdown('branch', 'Your branch', BRANCHES, branch, setBranch)}
        {dropdown('year', 'Year of study', YEARS, year, setYear)}

        <div aria-live="polite" className="rounded-xl border border-border bg-bg-secondary p-5 font-body text-[15px] leading-relaxed text-text-body">
          {!picked && !tips[year] && <p className="text-text-secondary">Your suggestions will appear here.</p>}
          {picked && (
            <>
              <p><strong className="text-text-primary">Jobs that fit {branch === 'Other' ? 'many branches' : branch}:</strong> {names(picked.jobs)}</p>
              <p className="mt-2"><strong className="text-text-primary">Good first skills:</strong> {names(picked.skills)}</p>
            </>
          )}
          {tips[year] && <p className={picked ? 'mt-2' : undefined}><strong className="text-text-primary">{year}:</strong> {tips[year]}</p>}
        </div>

        {error && <p role="alert" className="font-body text-sm text-danger">{error}</p>}

        <Button type="submit" className="w-full" disabled={saving || (!year && !branch)}>
          {saving ? 'Saving...' : 'Save and continue →'}
        </Button>
        <button
          type="button"
          onClick={() => finish({}, '/dashboard')}
          disabled={saving}
          className="w-full py-2 font-body text-sm text-text-secondary underline transition-colors hover:text-text-primary disabled:opacity-50"
        >
          Skip for now
        </button>
      </form>
    </div>
  )
}
