import { createPublicClient } from '@/lib/supabase/public'

export type PublishedCourse = {
  id: string
  title: string
  description: string | null
  badge: string | null
  instructor_name: string | null
  price: number
  original_price: number | null
}

const FIELDS = 'id, title, description, badge, instructor_name, price, original_price'

/** Courses published in the admin panel. RLS hides drafts from this anonymous client. */
export async function getPublishedCourses(): Promise<PublishedCourse[]> {
  const { data, error } = await createPublicClient().from('courses').select(FIELDS).order('created_at')
  if (error) console.error('[courses] list failed:', error.message)
  return (data ?? []) as PublishedCourse[]
}

export async function getPublishedCourse(id: string): Promise<PublishedCourse | null> {
  const { data, error } = await createPublicClient().from('courses').select(FIELDS).eq('id', id).maybeSingle()
  if (error) console.error('[courses] lookup failed:', error.message)
  return data as PublishedCourse | null
}
