import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import {
  adminBookings,
  adminCertificates,
  adminCourses,
  adminEligibleEnrollments,
  adminPayments,
} from '@/lib/data/admin'

const RESOURCES = {
  payments: adminPayments,
  certificates: adminCertificates,
  'eligible-enrollments': adminEligibleEnrollments,
  bookings: adminBookings,
  courses: adminCourses,
} as const

export async function GET(request: NextRequest) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const resource = request.nextUrl.searchParams.get('resource') as keyof typeof RESOURCES | null
  const loader = resource ? RESOURCES[resource] : undefined
  if (!loader) return NextResponse.json({ error: 'Unknown resource' }, { status: 400 })

  try {
    return NextResponse.json({ data: await loader() })
  } catch (error: any) {
    console.error(`[admin/data] ${resource} failed:`, error?.message ?? error)
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 })
  }
}
