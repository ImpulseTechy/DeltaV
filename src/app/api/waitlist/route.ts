import { NextResponse } from 'next/server'
import * as z from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'
import { rateLimit } from '@/lib/rateLimit'

const schema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  courseId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60),
})

/** "Notify me when this course opens". Joining twice is fine and changes nothing. */
export async function POST(req: Request) {
  const limited = await rateLimit(req, 'course-waitlist', { limit: 10, windowSeconds: 3600 })
  if (limited) return limited

  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })

  try {
    const { error } = await createAdminClient()
      .from('course_waitlist')
      .upsert(
        { email: parsed.data.email, course_id: parsed.data.courseId },
        { onConflict: 'email,course_id', ignoreDuplicates: true }
      )
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Waitlist signup failed:', error)
    return NextResponse.json({ error: 'Could not add you to the list. Please try again.' }, { status: 500 })
  }
}
