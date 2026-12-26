import type { MetadataRoute } from 'next'
import { getCourseCards } from '@/lib/data/courseCards'
import { TOPIC_IDS } from '@/data/skills/registry'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { SITE_URL } from '@/lib/site'
import { INTERVIEW_PAGES } from '@/lib/roadmaps/topicPages'
import { TOPICS } from '@/lib/validations/booking'

// Courses are published from the admin panel, so refresh every hour.
export const revalidate = 3600

const PAGES = ['', '/courses', '/workshops', '/book-workshop', '/roadmaps', '/topics', '/interview-questions', '/about', '/contact', '/verify', '/privacy', '/terms', '/refunds']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = await getCourseCards()
  return [
    ...PAGES,
    ...courses.map((c) => `/courses/${c.slug}`),
    ...TOPICS.map((t) => `/workshops/${t.value}`),
    ...Object.keys(ROADMAPS).map((slug) => `/roadmaps/${slug}`),
    ...Object.keys(INTERVIEW_PAGES).map((slug) => `/interview-questions/${slug}`),
    ...TOPIC_IDS.map((id) => `/topics/${id}`),
  ].map((path) => ({ url: SITE_URL + path }))
}
