import type { SupabaseClient } from '@supabase/supabase-js'

export type StudentEnrollment = {
  id: string
  status: string
  cohort_id: string
  cohorts: {
    id: string
    course_id: string
    start_date: string
    end_date: string
    courses: { title: string } | null
  } | null
}

/** Enrollments of the signed-in user, newest first (RLS limits rows to their own). Refunded ones are left out. */
export async function getMyEnrollments(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('enrollments')
    .select('id, status, cohort_id, cohorts ( id, course_id, start_date, end_date, courses ( title ) )')
    .eq('user_id', userId)
    .neq('status', 'suspended')
    .order('created_at', { ascending: false })

  if (error) console.error('[enrollments] query failed:', error.message)
  return (data ?? []) as unknown as StudentEnrollment[]
}

export function titleFromSlug(slug: string | undefined | null) {
  if (!slug) return 'Course'
  return slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

/** Rough cohort progress from its dates (0–100); there is no per-lesson tracking yet. */
export function cohortProgress(start?: string, end?: string) {
  if (!start || !end) return 0
  const s = new Date(start).getTime()
  const e = new Date(end).getTime()
  const now = Date.now()
  if (now <= s) return 0
  if (now >= e) return 100
  return Math.round(((now - s) / (e - s)) * 100)
}
