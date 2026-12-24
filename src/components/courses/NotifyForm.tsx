'use client'

import React, { useState } from 'react'
import Button from '@/components/ui/Button'
import { errorMessage } from '@/lib/errors'

/** Adds an email to a course's waitlist (Admin > Course Waitlist). */
export default function NotifyForm({ courseId }: { courseId: string }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, courseId }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(result.error || 'Could not add you to the list. Please try again.')
      setSubmitted(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div role="status" className="text-[13px] text-[#22c55e] font-body text-center py-2 bg-[#22c55e]/10 rounded border border-[#22c55e]/30">
        You&apos;re on the list! We&apos;ll notify you.
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 w-full">
      <input
        type="email"
        placeholder="Your email address"
        aria-label="Your email address"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="flex-1 min-w-0 bg-bg-tertiary border border-border rounded px-3 py-1.5 text-[13px] text-white focus:outline-none focus:border-orange font-body"
      />
      <Button type="submit" variant="primary" size="sm" loading={loading}>
        Join
      </Button>
      {error && <p role="alert" className="w-full text-red-500 text-xs font-body">{error}</p>}
    </form>
  )
}
