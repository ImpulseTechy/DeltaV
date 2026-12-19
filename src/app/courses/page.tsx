import type { Metadata } from 'next'
import React from 'react'
import SectionHeading from '@/components/ui/SectionHeading'
import CourseListClient, { CourseData } from '@/components/courses/CourseListClient'
import { createPublicClient } from '@/lib/supabase/public'
import { getOpenCohorts } from '@/lib/data/cohorts'
import { createAdminClient } from '@/lib/supabase/admin'

export async function generateMetadata(): Promise<Metadata> {
  const title = "Live Courses for ECE/EEE Students"
  const description = "Enroll in live cohort courses in IoT, Robotics, PLC Automation, and Embedded AI. IoT course for ECE students India, embedded systems course online India."
  return {
    title: `${title} | Delta V`,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: `/og?title=${encodeURIComponent(title)}&type=default` }],
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/og?title=${encodeURIComponent(title)}&type=default`]
    }
  }
}

// Batch dates, prices and availability come from the database.
export const revalidate = 60

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

/** Course ids an admin has set to draft (needs the service role: RLS hides drafts). */
async function draftCourseIds(): Promise<Set<string>> {
  try {
    const { data } = await createAdminClient().from('courses').select('id').eq('status', 'draft')
    return new Set((data ?? []).map((c) => c.id))
  } catch {
    return new Set()
  }
}

/** Overlay live cohort data on the marketing copy, and hide draft courses. */
async function withLiveCohorts(courses: CourseData[]): Promise<CourseData[]> {
  const slugs = courses.map((c) => c.slug)
  const [open, drafts] = await Promise.all([getOpenCohorts(createPublicClient(), slugs), draftCourseIds()])

  return courses
    .filter((course) => !drafts.has(course.slug))
    .map((course) => {
      const cohort = open.get(course.slug)
      if (cohort) {
        return {
          ...course,
          status: 'open' as const,
          price: inr(cohort.price),
          nextBatch: new Date(cohort.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        }
      }
      // No batch is taking enrollments: never advertise it as open.
      return course.status === 'open' ? { ...course, status: 'upcoming' as const, nextBatch: 'TBA' } : course
    })
}

// Hardcoded data for Phase 1
const COURSES: CourseData[] = [
  {
    title: 'IoT with ESP32',
    topicTag: 'ECE/IoT',
    duration: '6 weeks',
    nextBatch: 'July 14',
    price: '₹1,999',
    status: 'open',
    slug: 'esp32-iot-fundamentals',
  },
  {
    title: 'Embedded Systems & RTOS',
    topicTag: 'ECE/Embedded',
    duration: '8 weeks',
    nextBatch: 'Aug 4',
    price: '₹2,499',
    status: 'upcoming',
    slug: 'embedded-systems-rtos',
  },
  {
    title: 'PLC & Industrial Automation',
    topicTag: 'EEE/PLC',
    duration: '5 weeks',
    nextBatch: 'Aug 18',
    price: '₹1,999',
    status: 'upcoming',
    slug: 'plc-industrial-automation',
  },
  {
    title: 'CubeSat Design & Build',
    topicTag: 'ECE/Space',
    duration: '6 weeks',
    nextBatch: 'Sep 1',
    price: '₹2,999',
    status: 'upcoming',
    slug: 'cubesat-design-build',
  },
  {
    title: 'TinyML & Edge AI',
    topicTag: 'ECE/AI',
    duration: '4 weeks',
    nextBatch: 'Sep 15',
    price: '₹1,499',
    status: 'upcoming',
    slug: 'tinyml-edge-ai',
  },
  {
    title: 'VFD & Motor Drives',
    topicTag: 'EEE/Automation',
    duration: '3 weeks',
    nextBatch: 'TBA',
    price: '₹999',
    status: 'coming-soon',
    slug: 'vfd-motor-drives',
  },
]

export default async function CoursesPage() {
  const courses = await withLiveCohorts(COURSES)
  return (
    <main className="min-h-screen">
      {/* Page header section */}
      <section className="py-16 bg-bg-primary mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading 
            label="ALL COURSES" 
            title="Pick your course. Join the next cohort." 
            subtitle="Live instruction. Real hardware. Verified certificates."
          />
        </div>
      </section>

      {/* Filter and Grid */}
      <CourseListClient courses={courses} />
    </main>
  )
}
