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
    (data ?? []).map((c: any) => [c.id as string, (c.courses?.title as string) || (c.id as string)])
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
    .select('id, user_id, cohort_id, cert_id, issue_date, revoked')
    .order('issue_date', { ascending: false })
  if (error) throw error
  const [names, titles] = await Promise.all([profileNames(admin, data.map((c) => c.user_id)), courseTitles(admin)])
  return data.map((c) => ({
    id: c.id,
    student_name: names.get(c.user_id) ?? 'Unknown',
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

export async function adminCourses() {
  const admin = createAdminClient()
  const [{ data: courses, error }, { data: cohorts }, { data: enrollments }] = await Promise.all([
    admin.from('courses').select('id, title, description, badge, price').order('created_at'),
    admin.from('cohorts').select('id, course_id'),
    admin.from('enrollments').select('cohort_id'),
  ])
  if (error) throw error
  const courseOfCohort = new Map((cohorts ?? []).map((c) => [c.id, c.course_id]))
  const counts = new Map<string, number>()
  for (const e of enrollments ?? []) {
    const courseId = courseOfCohort.get(e.cohort_id)
    if (courseId) counts.set(courseId, (counts.get(courseId) ?? 0) + 1)
  }
  return (courses ?? []).map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.id,
    topic_tag: c.badge ?? '',
    description: c.description ?? '',
    instructor_name: '',
    is_featured: false,
    status: 'published' as const,
    enrollments: counts.get(c.id) ?? 0,
  }))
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
    recentEnrollments: rows.map((r: any) => ({
      id: r.id as string,
      student: names.get(r.user_id) ?? 'Unknown',
      course: titles.get(r.cohort_id) ?? r.cohort_id,
      amount: (r.payments?.amount as number) ?? 0,
      date: r.created_at as string,
      status: r.status as string,
    })),
  }
}
