import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  CLASSROOM_TABLES,
  classroomItemSchema,
  firstIssue,
  sessionUpdateSchema,
  type ClassroomKind,
} from '@/lib/validations/admin'

type Params = { params: Promise<{ id: string }> }

/** Add a session, material or announcement to a cohort's classroom. */
export async function POST(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id: cohortId } = await params
  const parsed = classroomItemSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 })

  const { kind, ...fields } = parsed.data
  const { data, error } = await createAdminClient()
    .from(CLASSROOM_TABLES[kind])
    .insert({ ...fields, cohort_id: cohortId })
    .select()
    .single()

  if (error) {
    if (error.code === '23503') return NextResponse.json({ error: 'Cohort not found' }, { status: 404 })
    console.error(`Create ${kind} failed:`, error)
    return NextResponse.json({ error: `Failed to add ${kind}` }, { status: 500 })
  }
  return NextResponse.json({ data }, { status: 201 })
}

/** Update a session (recording link, cancel, reschedule). ?itemId= */
export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id: cohortId } = await params
  const itemId = request.nextUrl.searchParams.get('itemId')
  if (!itemId) return NextResponse.json({ error: 'itemId is required' }, { status: 400 })

  const parsed = sessionUpdateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 })

  const { data, error } = await createAdminClient()
    .from('course_sessions')
    .update(parsed.data)
    .eq('id', itemId)
    .eq('cohort_id', cohortId)
    .select()
    .maybeSingle()

  if (error) {
    console.error('Update session failed:', error)
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 })
  }
  if (!data) return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  return NextResponse.json({ data })
}

/** Delete an item. ?kind=session|material|announcement&itemId= */
export async function DELETE(request: NextRequest, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id: cohortId } = await params
  const kind = request.nextUrl.searchParams.get('kind') as ClassroomKind | null
  const itemId = request.nextUrl.searchParams.get('itemId')
  if (!kind || !(kind in CLASSROOM_TABLES) || !itemId) {
    return NextResponse.json({ error: 'kind and itemId are required' }, { status: 400 })
  }

  const { data, error } = await createAdminClient()
    .from(CLASSROOM_TABLES[kind])
    .delete()
    .eq('id', itemId)
    .eq('cohort_id', cohortId)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error(`Delete ${kind} failed:`, error)
    return NextResponse.json({ error: `Failed to delete ${kind}` }, { status: 500 })
  }
  if (!data) return NextResponse.json({ error: 'Item not found' }, { status: 404 })
  return NextResponse.json({ success: true })
}
