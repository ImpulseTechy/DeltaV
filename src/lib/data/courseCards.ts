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
  duration: string
  nextBatch: string
  price: string
  /** 'open' only while a batch is taking enrollments. */
  status: 'open' | 'coming-soon'
}

/**
 * Every course a visitor may see: the built-in catalogue plus courses published in the admin
 * panel, without drafts. Dates, prices and availability come from the open batch.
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
      duration: base ? [base.duration, base.sessions && `${base.sessions} sessions`].filter(Boolean).join(' · ') : '',
      nextBatch: cohort ? formatDate(cohort.start_date) : 'To be announced',
      price: formatInr(cohort?.price ?? row?.price ?? base!.price),
      status: cohort ? 'open' : 'coming-soon',
    }
  })
}
