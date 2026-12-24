import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { nameProblem } from '@/lib/profile'
import { newCertId } from '@/lib/certificates/lookup'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin()
    if ('response' in auth) return auth.response

    const { enrollmentId } = await request.json()
    if (!enrollmentId || typeof enrollmentId !== 'string') {
      return NextResponse.json({ error: 'Enrollment ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const { data: enrollment, error: fetchError } = await admin
      .from('enrollments')
      .select('id, user_id, cohort_id')
      .eq('id', enrollmentId)
      .maybeSingle()

    if (fetchError || !enrollment) {
      return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 })
    }

    const { data: existing } = await admin
      .from('certificates')
      .select('cert_id, revoked')
      .eq('enrollment_id', enrollmentId)
      .eq('revoked', false)
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        { error: `A certificate (${existing.cert_id}) already exists for this enrollment` },
        { status: 409 }
      )
    }

    const { data: profile } = await admin
      .from('profiles')
      .select('full_name, name')
      .eq('id', enrollment.user_id)
      .maybeSingle()
    const studentName = profile?.full_name?.trim() || profile?.name?.trim()
    if (!studentName) {
      return NextResponse.json(
        { error: 'This student has no name on their profile. Ask them to complete it first.' },
        { status: 409 }
      )
    }

    if (nameProblem(studentName)) {
      return NextResponse.json(
        { error: `"${studentName}" cannot be printed. Ask the student to enter their name in English letters on their Profile page.` },
        { status: 409 }
      )
    }

    // Retry on the (very unlikely) chance of a cert_id collision.
    for (let attempt = 0; attempt < 3; attempt++) {
      const certId = newCertId()
      const { data: certificate, error: insertError } = await admin
        .from('certificates')
        .insert({
          user_id: enrollment.user_id,
          enrollment_id: enrollment.id,
          cohort_id: enrollment.cohort_id,
          student_name: studentName,
          cert_id: certId,
          revoked: false,
          // The PDF is rendered on demand from this record, so no file storage is needed.
          pdf_url: `/api/certificates/${certId}/pdf`,
        })
        .select('id, cert_id, issue_date, revoked, pdf_url')
        .single()

      if (!insertError) {
        await admin.from('enrollments').update({ status: 'completed' }).eq('id', enrollment.id)
        return NextResponse.json({ success: true, certificate })
      }
      if (insertError.code !== '23505') throw insertError
    }

    throw new Error('Could not generate a unique certificate ID')
  } catch (error) {
    console.error('Issue Certificate Error:', error)
    return NextResponse.json({ error: 'Failed to issue certificate' }, { status: 500 })
  }
}
