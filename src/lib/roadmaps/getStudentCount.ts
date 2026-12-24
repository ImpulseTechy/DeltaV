import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'

/** Number of students with saved progress on a roadmap; 0 when unknown. */
export const getStudentCount = unstable_cache(
  async (slug: string): Promise<number> => {
    try {
      const { data, error } = await createAdminClient().rpc('roadmap_student_count', { p_slug: slug })
      if (error) throw error
      return typeof data === 'number' ? data : 0
    } catch (error) {
      console.error('[roadmaps] student count failed:', error)
      return 0
    }
  },
  ['roadmap-student-count-v2'],
  { revalidate: 3600 }
)
