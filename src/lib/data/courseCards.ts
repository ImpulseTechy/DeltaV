import { createPublicClient } from '@/lib/supabase/public'
import { CATALOG } from '@/lib/data/catalog'
import { getDraftCourseIds, getOpenCohorts } from '@/lib/data/cohorts'
import { getPublishedCourses } from '@/lib/data/courses'
import { formatDate } from '@/lib/dates'
import { formatInr } from '@/lib/money'

export type CourseCardData = {
  slug: string
  title: string
  topicTag: string
  tagline: string
  /** The batch taking enrollments. Null for an upcoming course, which shows no price or dates. */
  batch: { starts: string; price: string; duration: string } | null
}

/**
 * Every course a visitor may see: the built-in catalogue plus courses published in the admin
 * panel, without drafts.
 */
export async function getCourseCards(): Promise<CourseCardData[]> {
  const [published, drafts] = await Promise.all([getPublishedCourses(), getDraftCourseIds()])
  const rows = new Map(published.map((c) => [c.id, c]))
  const builtIn = new Map(CATALOG.map((c) => [c.slug, c]))
  const slugs = [...new Set([...builtIn.keys(), ...rows.keys()])].filter((slug) => !drafts.has(slug))
  const open = await getOpenCohorts(createPublicClient(), slugs)

  return slugs.map((slug) => {
    const base = builtIn.get(slug)
    const row = rows.get(slug)
    const cohort = open.get(slug)
    return {
      slug,
      title: row?.title ?? base!.title,
      topicTag: row?.badge || base?.badge || 'Course',
      tagline: row?.description || base?.tagline || '',
      batch: cohort
        ? {
            starts: formatDate(cohort.start_date),
            price: formatInr(cohort.price),
            duration: base ? [base.duration, base.sessions && `${base.sessions} sessions`].filter(Boolean).join(' · ') : '',
          }
        : null,
    }
  })
}
