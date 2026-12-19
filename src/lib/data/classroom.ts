import type { SupabaseClient } from '@supabase/supabase-js'

export type ClassroomSession = {
  id: string
  cohort_id: string
  title: string
  start_time: string
  duration_minutes: number
  status: 'upcoming' | 'live' | 'completed' | 'cancelled'
  /** Only present from 30 minutes before start until the session ends. */
  join_link: string | null
  recording_url: string | null
}

export type ClassroomMaterial = {
  id: string
  cohort_id: string
  title: string
  type: 'pdf' | 'repo' | 'link' | 'video'
  url: string
  week_number: number
}

export type ClassroomAnnouncement = {
  id: string
  cohort_id: string
  title: string
  content: string
  created_at: string
}

const JOIN_WINDOW_MIN = 30

type SessionRow = {
  id: string
  cohort_id: string
  title: string
  start_time: string
  duration_minutes: number
  join_link: string | null
  recording_url: string | null
  cancelled: boolean
}

/** Status and join-link visibility are decided on the server, so links never reach the page early. */
export function toClassroomSession(row: SessionRow, now = Date.now()): ClassroomSession {
  const start = new Date(row.start_time).getTime()
  const end = start + row.duration_minutes * 60_000
  const status: ClassroomSession['status'] = row.cancelled
    ? 'cancelled'
    : now >= end
      ? 'completed'
      : now >= start
        ? 'live'
        : 'upcoming'
  const joinOpen = !row.cancelled && now >= start - JOIN_WINDOW_MIN * 60_000 && now < end

  return {
    id: row.id,
    cohort_id: row.cohort_id,
    title: row.title,
    start_time: row.start_time,
    duration_minutes: row.duration_minutes,
    status,
    join_link: joinOpen ? row.join_link : null,
    recording_url: row.recording_url,
  }
}

/** Classroom content for cohorts the signed-in student is enrolled in (RLS enforces access). */
export async function getClassroom(supabase: SupabaseClient, cohortIds: string[]) {
  if (cohortIds.length === 0) {
    return { sessions: [] as ClassroomSession[], materials: [] as ClassroomMaterial[], announcements: [] as ClassroomAnnouncement[] }
  }

  const [sessions, materials, announcements] = await Promise.all([
    supabase.from('course_sessions').select('*').in('cohort_id', cohortIds).order('start_time'),
    supabase.from('course_materials').select('*').in('cohort_id', cohortIds).order('week_number').order('created_at'),
    supabase.from('course_announcements').select('*').in('cohort_id', cohortIds).order('created_at', { ascending: false }),
  ])

  for (const r of [sessions, materials, announcements]) {
    if (r.error) console.error('[classroom] query failed:', r.error.message)
  }

  return {
    sessions: ((sessions.data ?? []) as SessionRow[]).map((s) => toClassroomSession(s)),
    materials: (materials.data ?? []) as ClassroomMaterial[],
    announcements: (announcements.data ?? []) as ClassroomAnnouncement[],
  }
}

/** The next session that has not ended yet, across the given cohorts. */
export async function getNextSession(supabase: SupabaseClient, cohortIds: string[]) {
  if (cohortIds.length === 0) return null
  const { data } = await supabase
    .from('course_sessions')
    .select('*')
    .in('cohort_id', cohortIds)
    .eq('cancelled', false)
    .gte('start_time', new Date(Date.now() - 6 * 3600_000).toISOString())
    .order('start_time')
    .limit(10)

  const upcoming = ((data ?? []) as SessionRow[])
    .map((s) => toClassroomSession(s))
    .find((s) => s.status === 'upcoming' || s.status === 'live')
  return upcoming ?? null
}

/** Number of finished, non-cancelled sessions (used as "sessions held"). */
export async function countCompletedSessions(supabase: SupabaseClient, cohortIds: string[]) {
  if (cohortIds.length === 0) return 0
  const { data } = await supabase
    .from('course_sessions')
    .select('start_time, duration_minutes')
    .in('cohort_id', cohortIds)
    .eq('cancelled', false)
    .lte('start_time', new Date().toISOString())
  const now = Date.now()
  return (data ?? []).filter((s) => new Date(s.start_time).getTime() + s.duration_minutes * 60_000 <= now).length
}
