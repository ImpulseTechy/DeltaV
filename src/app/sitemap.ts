import type { MetadataRoute } from 'next'
import { getCourseCards } from '@/lib/data/courseCards'
import { PROJECT_IDS } from '@/data/projects'
import { TOPIC_IDS } from '@/data/skills/registry'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { SITE_URL } from '@/lib/site'
import { NOTES_IDS } from '@/lib/notes/notes'
import { SHEET_IDS } from '@/lib/roadmaps/sheets'
import { INTERVIEW_PAGES } from '@/lib/roadmaps/topicPages'
import { TOPICS } from '@/lib/validations/booking'

// Courses are published from the admin panel, so refresh every hour.
export const revalidate = 3600

const PAGES = ['', '/courses', '/workshops', '/book-workshop', '/roadmaps', '/topics', '/find-your-roadmap', '/projects', '/notes', '/interview-questions', '/night-before', '/templates', '/mentors', '/about', '/contact', '/verify', '/privacy', '/terms', '/refunds']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = await getCourseCards()
  return [
    ...PAGES,
    ...courses.map((c) => `/courses/${c.slug}`),
    ...TOPICS.map((t) => `/workshops/${t.value}`),
    ...Object.keys(ROADMAPS).map((slug) => `/roadmaps/${slug}`),
    ...Object.keys(INTERVIEW_PAGES).map((slug) => `/interview-questions/${slug}`),
    ...NOTES_IDS.map((slug) => `/notes/${slug}`),
    ...SHEET_IDS.map((slug) => `/night-before/${slug}`),
    ...PROJECT_IDS.map((id) => `/projects/${id}`),
    ...TOPIC_IDS.map((id) => `/topics/${id}`),
  ].map((path) => ({ url: SITE_URL + path }))
}
