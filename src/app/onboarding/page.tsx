'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Button from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/client'
import { safeNextPath } from '@/lib/auth/redirect'
import { BRANCHES, YEARS, nameProblem } from '@/lib/profile'

function OnboardingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextParam = searchParams.get('next')

  const [isLoading, setIsLoading] = useState(false)
  const [isFetchingUser, setIsFetchingUser] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [college, setCollege] = useState('')
  const [year, setYear] = useState('')
  const [branch, setBranch] = useState('')

  const supabase = createClient()

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Autofill name from Google OAuth if available
        if (user.user_metadata?.full_name) {
          setName(user.user_metadata.full_name)
        } else if (user.user_metadata?.name) {
          setName(user.user_metadata.name)
        }
      } else {
        // If not logged in, redirect to auth
        router.push('/auth')
      }
      setIsFetchingUser(false)
    }

    fetchUser()
  }, [router, supabase.auth])

  /** Saves the given fields and marks onboarding finished, so the dashboard lets the student in. */
  const finish = async (fields: Record<string, string>) => {
    setIsLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('You must be logged in to complete your profile.')
      setIsLoading(false)
      return
    }

    const { error: upsertError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        ...fields,
        onboarded: true
      })

    if (upsertError) {
      setError(upsertError.message)
      setIsLoading(false)
    } else {
      const nextUrl = safeNextPath(nextParam)
      router.push(nextUrl)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const problem = nameProblem(name)
    if (problem) return setError(problem)
    // full_name is what certificates print.
    finish({ name: name.trim(), full_name: name.trim(), college, year, branch })
  }

  if (isFetchingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-start justify-center pt-20 px-4 bg-bg-primary">
      <div className="w-full max-w-[420px] bg-bg-secondary border border-border rounded-xl p-8 shadow-xl">
        <div className="flex flex-col mb-8 text-center">
          <h1 className="text-text-primary text-2xl font-display font-semibold mb-2">
            Complete your profile
          </h1>
          <p className="text-text-secondary text-[13px]">
            This helps us personalize your experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-text-primary mb-1.5">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="w-full bg-bg-tertiary border border-border text-text-primary rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="college" className="block text-sm font-medium text-text-primary mb-1.5">
              College Name
            </label>
            <input
              id="college"
              type="text"
              required
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              disabled={isLoading}
              className="w-full bg-bg-tertiary border border-border text-text-primary rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="year" className="block text-sm font-medium text-text-primary mb-1.5">
              Year of Study
            </label>
            <select
              id="year"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              disabled={isLoading}
              className="w-full bg-bg-tertiary border border-border text-text-primary rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent disabled:opacity-50 appearance-none"
            >
              <option value="" disabled>Select Year</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="branch" className="block text-sm font-medium text-text-primary mb-1.5">
              Branch
            </label>
            <select
              id="branch"
              required
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              disabled={isLoading}
              className="w-full bg-bg-tertiary border border-border text-text-primary rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent disabled:opacity-50 appearance-none"
            >
              <option value="" disabled>Select Branch</option>
              {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <div className="pt-2 flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading || !name || !college || !year || !branch}>
              {isLoading ? 'Saving...' : 'Complete Profile →'}
            </Button>
            
            <div className="text-center">
              <button
                type="button"
                onClick={() => finish({})}
                disabled={isLoading}
                className="text-sm text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50"
              >
                Skip for now →
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-bg-primary">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent"></div>
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  )
}
