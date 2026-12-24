import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getRoadmap } from '@/lib/roadmaps/data'

/** Imports progress a student made before signing in. Never downgrades a finished topic. */
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { roadmapSlug, progress } = (await req.json().catch(() => null)) ?? {}
    const roadmap = getRoadmap(roadmapSlug)
    if (!roadmap || !progress || typeof progress !== 'object') {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    // Reading known topics out of the payload ignores anything else that was sent.
    const updated_at = new Date().toISOString()
    const rows = (status: 'done' | 'in_progress') =>
      roadmap.skills
        .filter((id) => Object.hasOwn(progress, id) && progress[id] === status)
        .map((node_id) => ({ user_id: user.id, roadmap_slug: roadmapSlug, node_id, status, updated_at }))

    const onConflict = 'user_id,roadmap_slug,node_id'
    const done = rows('done')
    const started = rows('in_progress')
    const results = await Promise.all([
      done.length ? supabase.from('roadmap_progress').upsert(done, { onConflict }) : null,
      started.length ? supabase.from('roadmap_progress').upsert(started, { onConflict, ignoreDuplicates: true }) : null,
    ])
    const failed = results.find((r) => r?.error)
    if (failed) {
      console.error('Bulk import error:', failed.error)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    return NextResponse.json({ success: true, imported: done.length + started.length })
  } catch (err) {
    console.error('Error in bulk import:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
