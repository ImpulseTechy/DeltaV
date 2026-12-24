'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { importGuestProgress } from '@/lib/roadmaps/progress'

/** Shown to signed-in students: saves roadmap progress made before signing in to their account. */
export default function GuestSync() {
  const router = useRouter()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    importGuestProgress()
      .then((moved) => moved && router.refresh())
      .catch((error) => console.error('Could not sync roadmap progress:', error))
  }, [router])

  return null
}
