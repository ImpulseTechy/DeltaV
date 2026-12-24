import SectionHeading from '@/components/ui/SectionHeading'
import CourseListClient from '@/components/courses/CourseListClient'
import { getCourseCards } from '@/lib/data/courseCards'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Upcoming Courses for ECE/EEE Students',
  description: 'Upcoming live online courses for ECE and EEE students in India: IoT, embedded systems, PLC automation, CubeSat and edge AI. Leave your email to hear when one opens.',
  path: '/courses',
})

// Batch dates, prices and availability come from the database.
export const revalidate = 60

export default async function CoursesPage() {
  const courses = await getCourseCards()
  const anyOpen = courses.some((course) => course.batch)
  return (
    <div className="min-h-screen">
      {/* Page header section */}
      <section className="py-16 bg-bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            label="COURSES"
            title={anyOpen ? 'Pick your course.' : 'Live courses are coming.'}
            subtitle={anyOpen
              ? 'Courses with admissions open can be joined now. For the others, leave your email.'
              : 'Leave your email on a course and we will tell you when it opens. Until then, start with a free roadmap.'}
          />
        </div>
      </section>

      {/* Filter and Grid */}
      <CourseListClient courses={courses} />
    </div>
  )
}
