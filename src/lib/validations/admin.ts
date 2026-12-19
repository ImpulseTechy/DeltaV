import * as z from 'zod'

const slug = z
  .string()
  .trim()
  .min(3)
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens')
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
const httpUrl = z
  .string()
  .trim()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), 'Must start with http:// or https://')
const optionalUrl = z.union([httpUrl, z.literal('')]).optional().transform((v) => v || null)
const rupees = z.coerce.number().int().min(0).max(1_000_000)

export const courseCreateSchema = z.object({
  id: slug,
  title: z.string().trim().min(3).max(140),
  badge: z.string().trim().max(40).optional().transform((v) => v || null),
  description: z.string().trim().max(2000).optional().transform((v) => v || null),
  instructor_name: z.string().trim().max(80).optional().transform((v) => v || null),
  is_featured: z.boolean().default(false),
  price: rupees,
  original_price: z.union([rupees, z.literal('')]).optional().transform((v) => (v === '' || v === undefined ? null : v)),
  status: z.enum(['published', 'draft']).default('draft'),
})
export const courseUpdateSchema = courseCreateSchema.omit({ id: true }).partial()

const cohortFields = {
  start_date: isoDate,
  end_date: isoDate,
  price: rupees,
  seats: z.union([z.coerce.number().int().min(1).max(10000), z.literal('')]).optional().transform((v) => (v === '' || v === undefined ? null : v)),
  schedule_text: z.string().trim().max(120).optional().transform((v) => v || null),
  status: z.enum(['enrolling', 'active', 'completed']).default('enrolling'),
}
export const cohortCreateSchema = z
  .object({ id: slug, course_id: slug, ...cohortFields })
  .refine((c) => c.end_date >= c.start_date, { message: 'End date must be on or after start date', path: ['end_date'] })
export const cohortUpdateSchema = z.object(cohortFields).partial()

export const sessionSchema = z.object({
  kind: z.literal('session'),
  title: z.string().trim().min(2).max(160),
  start_time: z.string().datetime({ offset: true }),
  duration_minutes: z.coerce.number().int().min(5).max(600).default(60),
  join_link: optionalUrl,
  recording_url: optionalUrl,
})
export const materialSchema = z.object({
  kind: z.literal('material'),
  title: z.string().trim().min(2).max(160),
  type: z.enum(['pdf', 'repo', 'link', 'video']),
  url: httpUrl,
  week_number: z.coerce.number().int().min(1).max(52).default(1),
})
export const announcementSchema = z.object({
  kind: z.literal('announcement'),
  title: z.string().trim().min(2).max(160),
  content: z.string().trim().min(2).max(4000),
})
export const classroomItemSchema = z.discriminatedUnion('kind', [sessionSchema, materialSchema, announcementSchema])

/** Partial updates for existing items (e.g. adding a recording link after a session). */
export const sessionUpdateSchema = sessionSchema.omit({ kind: true }).partial().extend({ cancelled: z.boolean().optional() })

export const CLASSROOM_TABLES = {
  session: 'course_sessions',
  material: 'course_materials',
  announcement: 'course_announcements',
} as const
export type ClassroomKind = keyof typeof CLASSROOM_TABLES

export function firstIssue(error: z.ZodError) {
  const issue = error.issues[0]
  return issue ? `${issue.path.join('.') || 'input'}: ${issue.message}` : 'Invalid input'
}
