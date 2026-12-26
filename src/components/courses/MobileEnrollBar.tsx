'use client'

import React from 'react'
import Button from '@/components/ui/Button'
import { formatInr } from '@/lib/money'
import EnrollButton, { type EnrollCohort } from './EnrollButton'

interface MobileEnrollBarProps {
  slug: string
  cohort: EnrollCohort | null
  seatsLeft: number | null
  courseTitle?: string
  duration?: string
}

export default function MobileEnrollBar({ slug, cohort, seatsLeft, courseTitle, duration }: MobileEnrollBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-bg-secondary border-t border-border px-4 py-3 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.5)]">
      <div className="flex flex-col">
        <span className="text-text-primary font-body font-bold text-lg leading-tight">{cohort ? formatInr(cohort.price) : 'Upcoming'}</span>
        <span className="text-accent font-body text-xs font-medium">
          {!cohort ? 'Not open yet' : seatsLeft !== null ? `${seatsLeft} seats left` : cohort.dates}
        </span>
      </div>
      {cohort ? (
        <EnrollButton slug={slug} cohort={cohort} isCompact={true} courseTitle={courseTitle} duration={duration} />
      ) : (
        <Button variant="ghost" href="#notify">Notify Me</Button>
      )}
    </div>
  )
}
