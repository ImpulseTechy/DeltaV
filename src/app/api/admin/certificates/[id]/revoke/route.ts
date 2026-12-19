import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const { data, error } = await createAdminClient()
    .from('certificates')
    .update({ revoked: true })
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('Revoke certificate error:', error)
    return NextResponse.json({ error: 'Failed to revoke certificate' }, { status: 500 })
  }
  if (!data) return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })

  return NextResponse.json({ success: true })
}
