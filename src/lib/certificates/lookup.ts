import { randomBytes } from 'crypto'
import { createAdminClient } from '@/lib/supabase/admin'

export type CertificateRecord = {
  cert_id: string
  issue_date: string
  revoked: boolean
  studentName: string
  courseTitle: string
  startDate: string
  endDate: string
}

/**
 * Looks up a certificate for public verification. Uses the service role because student
 * profiles are not publicly readable; only the fields shown on a certificate are returned.
 */
export async function getCertificateByCertId(certId: string): Promise<CertificateRecord | null> {
  if (!/^DV-[A-Z0-9-]{4,20}$/i.test(certId)) return null

  let admin: ReturnType<typeof createAdminClient>
  try {
    admin = createAdminClient()
  } catch (e) {
    console.error('[certificates] admin client unavailable:', e)
    return null
  }
  const { data, error } = await admin
    .from('certificates')
    .select('cert_id, issue_date, revoked, user_id, cohorts ( start_date, end_date, courses ( title ) )')
    .eq('cert_id', certId)
    .maybeSingle()

  if (error) console.error('[certificates] lookup failed:', error.message)
  if (!data) return null

  const { data: profile } = await admin
    .from('profiles')
    .select('full_name, name')
    .eq('id', data.user_id)
    .maybeSingle()

  const cohort = data.cohorts as unknown as {
    start_date: string
    end_date: string
    courses: { title: string } | null
  } | null

  return {
    cert_id: data.cert_id,
    issue_date: data.issue_date,
    revoked: data.revoked,
    studentName: profile?.full_name || profile?.name || 'Delta V Student',
    courseTitle: cohort?.courses?.title || 'Delta V Course',
    startDate: cohort?.start_date || data.issue_date,
    endDate: cohort?.end_date || data.issue_date,
  }
}

/** Non-sequential certificate ID such as DV-2026-7K3QX9 (no look-alike characters). */
export function newCertId() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  const bytes = randomBytes(6)
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
  return `DV-${new Date().getFullYear()}-${suffix}`
}
