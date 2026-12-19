import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import { courseCreateSchema, firstIssue } from '@/lib/validations/admin'

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const parsed = courseCreateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 })

  const { data, error } = await createAdminClient().from('courses').insert(parsed.data).select().single()
  if (error) {
    if (error.code === '23505') return NextResponse.json({ error: 'A course with this slug already exists' }, { status: 409 })
    console.error('Create course failed:', error)
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 })
  }

  revalidatePath('/courses')
  revalidatePath('/')
  return NextResponse.json({ data }, { status: 201 })
}
