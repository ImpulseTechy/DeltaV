import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import { getMyEnrollments, titleFromSlug, cohortProgress } from '@/lib/data/enrollments'
import { formatDate } from '@/lib/dates'

export const metadata = {
  title: 'My Courses | Delta V',
}

export default async function MyCoursesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const enrollments = user ? await getMyEnrollments(supabase, user.id) : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-semibold text-text-primary text-3xl sm:text-4xl tracking-wide mb-2">
          My Courses
        </h1>
        <p className="font-body text-text-secondary text-[15px]">
          Access your enrolled cohorts, live sessions, and materials.
        </p>
      </div>

      {!enrollments || enrollments.length === 0 ? (
        <div className="bg-bg-secondary border border-border rounded-lg p-10 text-center">
          <p className="font-body text-text-secondary mb-6">You have not joined a course yet. See what is coming, or start a free roadmap now.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button href="/roadmaps">Start a Roadmap</Button>
            <Button variant="ghost" href="/courses">See Courses</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enrollment) => {
            const courseId = enrollment.cohorts?.course_id
            const title = enrollment.cohorts?.courses?.title || titleFromSlug(courseId)
            const startDate = enrollment.cohorts?.start_date
              ? formatDate(enrollment.cohorts.start_date)
              : 'TBA'
            const progress = cohortProgress(enrollment.cohorts?.start_date, enrollment.cohorts?.end_date)
            
            return (
              <div key={enrollment.id} className="bg-bg-secondary border border-border rounded-lg p-5 flex flex-col">
                <h2 className="font-display font-semibold text-text-primary text-2xl mb-1 line-clamp-2">
                  {title}
                </h2>
                <p className="font-body text-text-secondary text-sm mb-6">
                  Cohort started {startDate}
                </p>
                
                <div className="mt-auto">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-body text-[13px] text-text-secondary">Course Progress</span>
                    <span className="font-mono text-[11px] text-accent">{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden mb-6">
                    <div className="h-full bg-orange" style={{ width: `${progress}%` }} />
                  </div>
                  
                  <Link 
                    href={`/dashboard/courses/${courseId}`}
                    className="flex items-center justify-center w-full font-body font-medium transition-colors bg-transparent border border-border text-text-primary hover:bg-bg-tertiary text-sm py-2.5 px-4 rounded-md"
                  >
                    Open Classroom →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
