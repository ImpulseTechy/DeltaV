import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { rateLimit } from '@/lib/rateLimit'

export async function POST(req: Request) {
  try {
    const limited = await rateLimit(req, 'roadmap-notify', { limit: 5, windowSeconds: 3600 })
    if (limited) return limited

    const { roadmapSlug, email } = await req.json()

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (
      typeof roadmapSlug !== 'string' || !roadmapSlug.trim() || roadmapSlug.length > 100 ||
      typeof email !== 'string' || email.length > 254 || !EMAIL_RE.test(email)
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = createAdminClient()

    const { error } = await supabase.from('roadmap_suggestions').insert([
      { branch_name: roadmapSlug.trim(), email: email.trim().toLowerCase() }
    ])

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json(
        { error: 'Failed to save subscription' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Notify API error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
