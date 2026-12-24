import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getRoadmap } from '@/lib/roadmaps/data'

/** Saves the signed-in student's status for one roadmap topic. */
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { roadmapSlug, nodeId, status } = (await req.json().catch(() => null)) ?? {}
    if (!getRoadmap(roadmapSlug)?.skills.includes(nodeId)) {
      return NextResponse.json({ error: 'Unknown roadmap topic' }, { status: 400 })
    }
    if (!['pending', 'in_progress', 'done'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const { error } = await supabase.from('roadmap_progress').upsert(
      { user_id: user.id, roadmap_slug: roadmapSlug, node_id: nodeId, status, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,roadmap_slug,node_id' }
    )
    if (error) {
      console.error('Saving roadmap progress failed:', error)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Error in progress POST:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
