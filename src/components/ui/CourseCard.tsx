'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Badge from './Badge'
import Button from './Button'
import NotifyForm from '@/components/courses/NotifyForm'
import type { CourseCardData } from '@/lib/data/courseCards'

export default function CourseCard({ title, topicTag, duration, nextBatch, price, status, slug }: CourseCardData) {
  const [showNotifyForm, setShowNotifyForm] = useState(false)
  const isOpen = status === 'open'

  return (
    <div className="flex flex-col bg-bg-secondary border border-border hover:border-border-light rounded-lg p-5 transition-all duration-300 min-h-[260px]">
      <div className="flex items-start justify-between mb-4">
        <span className="font-mono text-[10px] text-orange border border-orange/30 bg-orange/5 px-2.5 py-0.5 rounded tracking-wider uppercase">
          {topicTag}
        </span>
      </div>

      <h3 className="font-display text-white text-[1.4rem] font-semibold leading-snug mb-3">
        <Link href={`/courses/${slug}`} className="hover:text-orange-light transition-colors">{title}</Link>
      </h3>

      <div className="flex flex-col gap-1 mb-6">
        {duration && (
          <div className="flex items-center gap-1.5 text-[13px] text-text-secondary font-body">
            <span className="text-text-muted">Duration:</span>
            <span>{duration}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-[13px] text-text-secondary font-body">
          <span className="text-text-muted">Next Batch:</span>
          <span>{nextBatch}</span>
        </div>
      </div>

      <div className="flex items-end justify-between mt-auto pt-4 border-t border-border/40 min-h-[50px]">
        {showNotifyForm ? (
          <NotifyForm courseId={slug} />
        ) : (
          <>
            <div className="flex flex-col items-start gap-1">
              <span className="text-[11px] text-text-muted uppercase tracking-wider font-mono">Price</span>
              <div className="flex items-center gap-2">
                <span className="font-body font-bold text-white text-base">{price}</span>
                <Badge variant={isOpen ? 'open' : 'pending'} label={isOpen ? 'Admissions Open' : 'Coming Soon'} />
              </div>
            </div>

            {isOpen ? (
              <Link
                href={`/courses/${slug}`}
                className="font-body text-sm font-medium text-orange hover:text-orange-light transition-colors flex items-center gap-1 group"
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
