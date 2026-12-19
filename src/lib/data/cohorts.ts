import type { SupabaseClient } from '@supabase/supabase-js'
import { createAdminClient } from '@/lib/supabase/admin'

export type OpenCohort = {
  id: string
  course_id: string
  start_date: string
  end_date: string
  price: number
  schedule_text: string | null
  seats: number | null
  seatsLeft: number | null
}

const today = () => new Date().toISOString().slice(0, 10)

/**
 * The cohort currently taking enrollments for a course: status 'enrolling', not yet ended,
 * earliest start first, and not full. Returns null when enrollment is closed.
 */
export async function getOpenCohort(supabase: SupabaseClient, courseId: string): Promise<OpenCohort | null> {
  const { data, error } = await supabase
    .from('cohorts')
    .select('id, course_id, start_date, end_date, price, schedule_text, seats, status')
    .eq('course_id', courseId)
    .eq('status', 'enrolling')
    .gte('end_date', today())
    .order('start_date', { ascending: true })
    .limit(5)

  if (error) {
    console.error('[cohorts] open cohort lookup failed:', error.message)
    return null
  }

  for (const c of data ?? []) {
    let seatsLeft: number | null = null
    if (c.seats) {
      const { data: taken } = await supabase.rpc('cohort_seats_taken', { p_cohort_id: c.id })
      seatsLeft = Math.max(0, c.seats - (typeof taken === 'number' ? taken : 0))
      if (seatsLeft === 0) continue
    }
    return {
      id: c.id,
      course_id: c.course_id,
      start_date: c.start_date,
      end_date: c.end_date,
      price: c.price,
      schedule_text: c.schedule_text ?? null,
      seats: c.seats ?? null,
      seatsLeft,
    }
  }
  return null
}

/** Open cohort per course id, for list pages. */
export async function getOpenCohorts(supabase: SupabaseClient, courseIds: string[]) {
  const entries = await Promise.all(courseIds.map(async (id) => [id, await getOpenCohort(supabase, id)] as const))
  return new Map(entries)
}

export function formatCohortDates(start: string, end: string) {
  const s = new Date(start)
  const e = new Date(end)
  const sameYear = s.getFullYear() === e.getFullYear()
  const fmt = (d: Date, withYear: boolean) =>
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) })
  return `${fmt(s, !sameYear)} – ${fmt(e, true)}`
}

/** True when an admin has set the course to draft (service role: RLS hides drafts from the public). */
export async function isDraftCourse(courseId: string): Promise<boolean> {
  try {
    const { data } = await createAdminClient().from('courses').select('status').eq('id', courseId).maybeSingle()
    return data?.status === 'draft'
  } catch {
    return false
  }
}
