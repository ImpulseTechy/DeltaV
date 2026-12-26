'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Badge from './Badge'
import Button from './Button'
import NotifyForm from '@/components/courses/NotifyForm'
import type { CourseCardData } from '@/lib/data/courseCards'

export default function CourseCard({ title, topicTag, tagline, batch, slug }: CourseCardData) {
  const [showNotifyForm, setShowNotifyForm] = useState(false)

  return (
    <div className="flex flex-col bg-bg-secondary border border-border hover:border-border-light rounded-lg p-5 transition-all duration-300 min-h-[260px]">
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className="font-mono text-[10px] text-accent border border-accent/30 bg-orange/5 px-2.5 py-0.5 rounded tracking-wider uppercase">
          {topicTag}
        </span>
        <Badge variant={batch ? 'open' : 'upcoming'} label={batch ? 'Admissions Open' : 'Upcoming'} />
      </div>

      <h3 className="font-display text-text-primary text-[1.4rem] font-semibold leading-snug mb-3">
        <Link href={`/courses/${slug}`} className="hover:text-accent-light transition-colors">{title}</Link>
      </h3>

      {tagline && <p className="font-body text-[13px] text-text-secondary leading-relaxed mb-6 line-clamp-3">{tagline}</p>}

      {batch && (
        <div className="flex flex-col gap-1 mb-6 text-[13px] text-text-secondary font-body">
          {batch.duration && <div><span className="text-text-muted">Duration:</span> {batch.duration}</div>}
          <div><span className="text-text-muted">Next Batch:</span> {batch.starts}</div>
        </div>
      )}

      <div className="flex items-end justify-between mt-auto pt-4 border-t border-border/40 min-h-[50px]">
        {showNotifyForm ? (
          <NotifyForm courseId={slug} />
        ) : (
          <>
            {batch ? (
              <span className="font-body font-bold text-text-primary text-base">{batch.price}</span>
            ) : (
              <Link href={`/courses/${slug}`} className="font-body text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
                About this course
              </Link>
            )}

            {batch ? (
              <Link
                href={`/courses/${slug}`}
                className="font-body text-sm font-medium text-accent hover:text-accent-light transition-colors flex items-center gap-1 group"
              >
                Enroll <span className="transform translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => setShowNotifyForm(true)}>
                Notify Me
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
