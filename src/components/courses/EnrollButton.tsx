'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import { formatInr } from '@/lib/money'
import { createClient } from '@/lib/supabase/client'
import EnrollModal from '@/components/enrollment/EnrollModal'

export type EnrollCohort = {
  id: string
  price: number
  dates: string
}

interface EnrollButtonProps {
  slug: string
  /** The cohort open for enrollment. */
  cohort: EnrollCohort
  isCompact?: boolean
  courseTitle?: string
  duration?: string
}

export default function EnrollButton({ slug, cohort, isCompact = false, courseTitle = 'Course', duration }: EnrollButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const handleEnrollClick = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        setShowModal(true)
      } else {
        router.push(`/auth?next=${encodeURIComponent(`/courses/${slug}`)}`)
      }
    } catch (error) {
      console.error('Error checking session:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="primary"
        size={isCompact ? 'md' : 'lg'}
        className={isCompact ? '' : 'w-full py-3'}
        onClick={handleEnrollClick}
        loading={loading}
      >
        {isCompact ? 'Enroll Now →' : `Enroll Now — ${formatInr(cohort.price)}`}
      </Button>

      {showModal && (
        <EnrollModal
          courseTitle={courseTitle}
          cohortDates={cohort.dates}
          duration={duration}
          price={cohort.price}
          cohortId={cohort.id}
          slug={slug}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  )
}
