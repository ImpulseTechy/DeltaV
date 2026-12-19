import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { cohortCreateSchema, firstIssue } from '@/lib/validations/admin'

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const parsed = cohortCreateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 })

  const { data, error } = await createAdminClient().from('cohorts').insert(parsed.data).select().single()
  if (error) {
    if (error.code === '23505') return NextResponse.json({ error: 'A cohort with this ID already exists' }, { status: 409 })
    if (error.code === '23503') return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    console.error('Create cohort failed:', error)
    return NextResponse.json({ error: 'Failed to create cohort' }, { status: 500 })
  }

  revalidatePath('/courses')
  revalidatePath(`/courses/${parsed.data.course_id}`)
  revalidatePath('/')
  return NextResponse.json({ data }, { status: 201 })
}
