import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { cohortUpdateSchema, firstIssue } from '@/lib/validations/admin'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = cohortUpdateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 })
  if (Object.keys(parsed.data).length === 0) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })

  const { data, error } = await createAdminClient().from('cohorts').update(parsed.data).eq('id', id).select().maybeSingle()
  if (error) {
    if (error.code === '23514') return NextResponse.json({ error: 'End date must be on or after start date' }, { status: 400 })
    console.error('Update cohort failed:', error)
    return NextResponse.json({ error: 'Failed to update cohort' }, { status: 500 })
  }
  if (!data) return NextResponse.json({ error: 'Cohort not found' }, { status: 404 })

  revalidatePath('/courses')
  revalidatePath(`/courses/${data.course_id}`)
  revalidatePath('/')
  return NextResponse.json({ data })
}
