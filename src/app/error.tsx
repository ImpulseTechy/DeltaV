'use client'

import { useEffect } from 'react'
import Button from '@/components/ui/Button'

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error])

  return (
    <div className="max-w-xl mx-auto px-4 py-24 sm:py-32 text-center">
      <h1 className="font-display font-semibold text-text-primary text-4xl mb-4">Something went wrong</h1>
      <p className="font-body text-text-secondary mb-8">This page did not load. Please try again in a moment.</p>
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <Button size="lg" onClick={() => retry()}>Try Again</Button>
        <Button href="/" size="lg" variant="ghost">Go to the Home Page</Button>
      </div>
    </div>
  )
}
