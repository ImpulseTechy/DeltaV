import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { courseUpdateSchema, firstIssue } from '@/lib/validations/admin'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = courseUpdateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 })
  if (Object.keys(parsed.data).length === 0) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })

  const { data, error } = await createAdminClient()
    .from('courses')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle()

  if (error) {
    console.error('Update course failed:', error)
    return NextResponse.json({ error: 'Failed to update course' }, { status: 500 })
  }
  if (!data) return NextResponse.json({ error: 'Course not found' }, { status: 404 })

  revalidatePath('/courses')
  revalidatePath(`/courses/${id}`)
  revalidatePath('/')
  return NextResponse.json({ data })
}
