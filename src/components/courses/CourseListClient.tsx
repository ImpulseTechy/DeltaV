'use client'

import React, { useState } from 'react'
import { clsx } from 'clsx'
import CourseCard from '@/components/ui/CourseCard'
import Button from '@/components/ui/Button'
import type { CourseCardData } from '@/lib/data/courseCards'

interface CourseListClientProps {
  courses: CourseCardData[]
}

// Words in a course's topic tag (e.g. "ECE / Space") that each filter matches.
const TOPIC_FILTERS: Record<string, string[]> = {
  IoT: ['iot'],
  Robotics: ['robotics', 'robot'],
  Embedded: ['embedded'],
  'PLC/Automation': ['plc', 'automation'],
  CubeSat: ['space', 'cubesat', 'satellite'],
  AI: ['ai', 'ml', 'tinyml'],
}

const matches = (course: CourseCardData, filter: string) =>
  course.topicTag.toLowerCase().split(/[^a-z0-9]+/).some((word) => TOPIC_FILTERS[filter].includes(word))

export default function CourseListClient({ courses }: CourseListClientProps) {
  const [activeFilter, setActiveFilter] = useState('All')

  // Only offer filters that have at least one course.
  const filters = ['All', ...Object.keys(TOPIC_FILTERS).filter((f) => courses.some((c) => matches(c, f)))]
  const filteredCourses = activeFilter === 'All' ? courses : courses.filter((c) => matches(c, activeFilter))

  return (
    <>
      {/* Filter Bar (Sticky) */}
      <div className="sticky top-16 z-40 bg-bg-primary/95 backdrop-blur border-b border-border py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar pb-1">
            {filters.map((topic) => (
              <button
                key={topic}
                onClick={() => setActiveFilter(topic)}
                aria-pressed={activeFilter === topic}
                className={clsx(
                  "whitespace-nowrap font-body text-[13px] rounded-full px-4 py-1 transition-colors border",
                  activeFilter === topic 
                    ? "bg-orange-dim border-accent text-accent" 
                    : "bg-transparent border-border text-text-secondary hover:text-text-primary hover:border-border-light"
                )}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Course Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <h2 className="sr-only">Course list</h2>
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard key={course.slug} {...course} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-text-muted font-body">
            No courses found for &quot;{activeFilter}&quot;. Check back later!
          </div>
        )}

        {/* CTA Strip Below Grid */}
        <div className="mt-16 lg:mt-24 w-full bg-bg-secondary border border-border rounded-xl p-8 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-6">
          <span className="font-body text-text-secondary text-lg">Want to start learning today? The roadmaps are free.</span>
          <Button variant="ghost" size="lg" href="/roadmaps" className="whitespace-nowrap">
            Open the Roadmaps →
          </Button>
        </div>
      </div>
    </>
  )
}
