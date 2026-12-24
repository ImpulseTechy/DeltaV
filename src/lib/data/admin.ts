import { createAdminClient } from '@/lib/supabase/admin'

type Admin = ReturnType<typeof createAdminClient>

async function profileNames(admin: Admin, ids: (string | null)[]) {
  const unique = [...new Set(ids.filter(Boolean))] as string[]
  if (unique.length === 0) return new Map<string, string>()
  const { data } = await admin.from('profiles').select('id, full_name, name, email').in('id', unique)
  return new Map((data ?? []).map((p) => [p.id, p.full_name || p.name || p.email || 'Unknown']))
}

async function courseTitles(admin: Admin) {
  const { data } = await admin.from('cohorts').select('id, courses ( title )')
  return new Map(
    ((data ?? []) as unknown as { id: string; courses: { title: string } | null }[]).map((c) => [c.id, c.courses?.title || c.id])
  )
}

export async function adminPayments() {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('payments')
    .select('id, user_id, cohort_id, razorpay_order_id, amount, status, created_at')
    .order('created_at', { ascending: false })
    .limit(500)
  if (error) throw error
  const [names, titles] = await Promise.all([profileNames(admin, data.map((p) => p.user_id)), courseTitles(admin)])
  return data.map((p) => ({
    id: p.id,
    student_name: names.get(p.user_id) ?? 'Unknown',
    course_name: titles.get(p.cohort_id) ?? p.cohort_id ?? '—',
    razorpay_order_id: p.razorpay_order_id,
    amount: p.amount,
    status: p.status,
    created_at: p.created_at,
  }))
}

export async function adminCertificates() {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('certificates')
    .select('id, user_id, cohort_id, student_name, cert_id, issue_date, revoked')
    .order('issue_date', { ascending: false })
  if (error) throw error
  const [names, titles] = await Promise.all([profileNames(admin, data.map((c) => c.user_id)), courseTitles(admin)])
  return data.map((c) => ({
    id: c.id,
    student_name: c.student_name || names.get(c.user_id) || 'Unknown',
    course_name: titles.get(c.cohort_id) ?? c.cohort_id,
    issue_date: c.issue_date,
    cert_id: c.cert_id,
    revoked: c.revoked,
  }))
}

/** Enrollments that do not yet have a valid certificate (for the "Issue certificate" picker). */
export async function adminEligibleEnrollments() {
  const admin = createAdminClient()
  const [{ data: enrollments, error }, { data: certs }] = await Promise.all([
    admin.from('enrollments').select('id, user_id, cohort_id, status').order('created_at', { ascending: false }),
    admin.from('certificates').select('enrollment_id').eq('revoked', false),
  ])
  if (error) throw error
  const certified = new Set((certs ?? []).map((c) => c.enrollment_id))
  const pending = (enrollments ?? []).filter((e) => !certified.has(e.id) && e.status !== 'suspended')
  const [names, titles] = await Promise.all([profileNames(admin, pending.map((e) => e.user_id)), courseTitles(admin)])
  return pending.map((e) => ({
    id: e.id,
    label: `${names.get(e.user_id) ?? 'Unknown'} — ${titles.get(e.cohort_id) ?? e.cohort_id} (${e.status})`,
  }))
}

export async function adminBookings() {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('workshop_bookings')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export type AdminCohort = {
  id: string
  course_id: string
  start_date: string
  end_date: string
  price: number
  seats: number | null
  schedule_text: string | null
  status: 'enrolling' | 'active' | 'completed'
  enrolled: number
}

export type AdminCourse = {
  id: string
  title: string
  badge: string | null
  description: string | null
  instructor_name: string | null
  is_featured: boolean
  price: number
  original_price: number | null
  status: 'published' | 'draft'
  enrollments: number
  cohorts: AdminCohort[]
}

export async function adminCourses(): Promise<AdminCourse[]> {
  const admin = createAdminClient()
  const [{ data: courses, error }, { data: cohorts }, { data: enrollments }] = await Promise.all([
    admin.from('courses').select('*').order('created_at'),
    admin.from('cohorts').select('*').order('start_date', { ascending: false }),
    admin.from('enrollments').select('cohort_id, status'),
  ])
  if (error) throw error

  const perCohort = new Map<string, number>()
  for (const e of enrollments ?? []) {
    if (e.status !== 'suspended') perCohort.set(e.cohort_id, (perCohort.get(e.cohort_id) ?? 0) + 1)
  }

  type CourseRow = Omit<AdminCourse, 'enrollments' | 'cohorts'>
  type CohortRow = Omit<AdminCohort, 'enrolled'>
  return ((courses ?? []) as CourseRow[]).map((c) => {
    const own = ((cohorts ?? []) as CohortRow[])
      .filter((h) => h.course_id === c.id)
      .map((h) => ({
        id: h.id,
        course_id: h.course_id,
        start_date: h.start_date,
        end_date: h.end_date,
        price: h.price,
        seats: h.seats ?? null,
        schedule_text: h.schedule_text ?? null,
        status: h.status ?? 'enrolling',
        enrolled: perCohort.get(h.id) ?? 0,
      }))
    return {
      id: c.id,
      title: c.title,
      badge: c.badge ?? null,
      description: c.description ?? null,
      instructor_name: c.instructor_name ?? null,
      is_featured: !!c.is_featured,
      price: c.price,
      original_price: c.original_price ?? null,
      status: c.status ?? 'published',
      enrollments: own.reduce((sum, h) => sum + h.enrolled, 0),
      cohorts: own,
    }
  })
}

export async function adminCohortDetail(cohortId: string) {
  const admin = createAdminClient()
  const [cohort, sessions, materials, announcements] = await Promise.all([
    admin.from('cohorts').select('*, courses ( title )').eq('id', cohortId).maybeSingle(),
    admin.from('course_sessions').select('*').eq('cohort_id', cohortId).order('start_time'),
    admin.from('course_materials').select('*').eq('cohort_id', cohortId).order('week_number').order('created_at'),
    admin.from('course_announcements').select('*').eq('cohort_id', cohortId).order('created_at', { ascending: false }),
  ])
  if (cohort.error) throw cohort.error
  if (!cohort.data) return null
  for (const r of [sessions, materials, announcements]) if (r.error) throw r.error
  return {
    cohort: cohort.data,
    sessions: sessions.data ?? [],
    materials: materials.data ?? [],
    announcements: announcements.data ?? [],
  }
}

export type AdminUser = {
  id: string
  name: string
  email: string
  college: string | null
  year: string | null
  branch: string | null
  role: string
  created_at: string
  enrollments: number
}

export async function adminUsers(): Promise<AdminUser[]> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('profiles')
    .select('id, name, full_name, email, college, year, branch, role, created_at')
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) throw error

  const { data: enrollments, error: enrollError } = await admin
    .from('enrollments')
    .select('user_id')
    .neq('status', 'suspended')
  if (enrollError) throw enrollError
  const counts = new Map<string, number>()
  for (const e of enrollments) counts.set(e.user_id, (counts.get(e.user_id) ?? 0) + 1)

  return data.map(({ full_name, ...u }) => ({
    ...u,
    name: full_name || u.name || '',
    email: u.email ?? '',
    enrollments: counts.get(u.id) ?? 0,
  }))
}

export type AdminWaitlistEntry = { id: string; email: string; course_id: string; created_at: string }

export async function adminWaitlist(): Promise<AdminWaitlistEntry[]> {
  const { data, error } = await createAdminClient()
    .from('course_waitlist')
    .select('id, email, course_id, created_at')
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) throw error
  return data
}

export async function adminOverview() {
  const admin = createAdminClient()
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  const today = new Date().toISOString().slice(0, 10)

  const [enrollCount, monthPayments, pendingWorkshops, activeCohorts, recent] = await Promise.all([
    admin.from('enrollments').select('id', { count: 'exact', head: true }),
    admin.from('payments').select('amount').eq('status', 'captured').gte('created_at', startOfMonth.toISOString()),
    admin.from('workshop_bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    admin.from('cohorts').select('id', { count: 'exact', head: true }).gte('end_date', today),
    admin
      .from('enrollments')
      .select('id, user_id, cohort_id, status, created_at, payments ( amount )')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const rows = recent.data ?? []
  const [names, titles] = await Promise.all([profileNames(admin, rows.map((r) => r.user_id)), courseTitles(admin)])

  return {
    metrics: {
      totalEnrollments: enrollCount.count ?? 0,
      revenueThisMonth: (monthPayments.data ?? []).reduce((sum, p) => sum + (p.amount ?? 0), 0),
      pendingWorkshops: pendingWorkshops.count ?? 0,
      activeCohorts: activeCohorts.count ?? 0,
    },
    recentEnrollments: (rows as unknown as {
      id: string; user_id: string; cohort_id: string; status: string; created_at: string
      payments: { amount: number } | null
    }[]).map((r) => ({
      id: r.id,
      student: names.get(r.user_id) ?? 'Unknown',
      course: titles.get(r.cohort_id) ?? r.cohort_id,
      amount: r.payments?.amount ?? 0,
      date: r.created_at,
      status: r.status,
    })),
  }
}
