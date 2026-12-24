import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { errorMessage } from '@/lib/errors'
import {
  adminBookings,
  adminCertificates,
  adminCohortDetail,
  adminCourses,
  adminEligibleEnrollments,
  adminPayments,
  adminUsers,
  adminWaitlist,
} from '@/lib/data/admin'

const RESOURCES = {
  payments: adminPayments,
  certificates: adminCertificates,
  'eligible-enrollments': adminEligibleEnrollments,
  bookings: adminBookings,
  courses: adminCourses,
  users: adminUsers,
  waitlist: adminWaitlist,
  cohort: null, // handled specially below (needs ?id=)
} as const

export async function GET(request: NextRequest) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const resource = request.nextUrl.searchParams.get('resource') as keyof typeof RESOURCES | null
  const loader = resource ? RESOURCES[resource] : undefined
  if (loader === undefined) return NextResponse.json({ error: 'Unknown resource' }, { status: 400 })

  try {
    if (resource === 'cohort') {
      const id = request.nextUrl.searchParams.get('id')
      if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
      const detail = await adminCohortDetail(id)
      if (!detail) return NextResponse.json({ error: 'Cohort not found' }, { status: 404 })
      return NextResponse.json({ data: detail })
    }
    if (!loader) return NextResponse.json({ error: 'Unknown resource' }, { status: 400 })
    return NextResponse.json({ data: await loader() })
  } catch (error) {
    console.error(`[admin/data] ${resource} failed:`, errorMessage(error))
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 })
  }
}
