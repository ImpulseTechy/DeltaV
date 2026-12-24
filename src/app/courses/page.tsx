import SectionHeading from '@/components/ui/SectionHeading'
import CourseListClient from '@/components/courses/CourseListClient'
import { getCourseCards } from '@/lib/data/courseCards'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Live Courses for ECE/EEE Students',
  description: 'Live online courses for ECE and EEE students in India: IoT, embedded systems, PLC automation, CubeSat and edge AI. Hands-on projects and a verifiable certificate.',
  path: '/courses',
})

// Batch dates, prices and availability come from the database.
export const revalidate = 60

export default async function CoursesPage() {
  const courses = await getCourseCards()
  return (
    <div className="min-h-screen">
      {/* Page header section */}
      <section className="py-16 bg-bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            label="ALL COURSES" 
            title="Pick your course. Join the next cohort." 
            subtitle="Live instruction. Real hardware. Verified certificates."
          />
        </div>
      </section>

      {/* Filter and Grid */}
      <CourseListClient courses={courses} />
    </div>
  )
}
