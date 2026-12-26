import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import CourseTabs from '@/components/dashboard/CourseTabs'
import { getMyEnrollments, titleFromSlug } from '@/lib/data/enrollments'
import { getClassroom } from '@/lib/data/classroom'

// Session status and join links depend on the current time.
export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return {
    title: `${titleFromSlug(slug)} | Classroom | Delta V`,
  }
}

export default async function ClassroomPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const myEnrollments = user ? await getMyEnrollments(supabase, user.id) : []
  const enrollments = myEnrollments.filter((e) => e.cohorts?.course_id === slug)

  if (enrollments.length === 0) {
    // User is not enrolled in this course
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <h1 className="font-display font-semibold text-text-primary text-3xl mb-4">You are not in this course</h1>
        <p className="font-body text-text-secondary max-w-md mx-auto mb-8">
          This account has not joined this course. If you think that is a mistake, <Link href="/contact" className="text-accent underline">contact us</Link>.
        </p>
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center justify-center font-body font-medium transition-colors bg-orange hover:bg-orange-light text-on-orange text-sm py-2 px-6 rounded-md"
        >
          Back to My Courses
        </Link>
      </div>
    )
  }

  const { sessions, materials, announcements } = await getClassroom(supabase, enrollments.map((e) => e.cohort_id))

  const title = enrollments[0].cohorts?.courses?.title || titleFromSlug(slug)

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center text-text-secondary font-body text-[13px] mb-4">
          <Link href="/dashboard/courses" className="hover:text-text-primary transition-colors">My Courses</Link>
          <span className="mx-2">›</span>
          <span className="text-text-primary truncate">{title}</span>
        </div>
        <h1 className="font-display font-semibold text-text-primary text-3xl sm:text-4xl tracking-wide">
          {title}
        </h1>
      </div>

      <div className="bg-bg-secondary border border-border rounded-lg p-1 sm:p-6">
        <CourseTabs
          sessions={sessions}
          materials={materials}
          announcements={announcements}
        />
      </div>
    </div>
  )
}
