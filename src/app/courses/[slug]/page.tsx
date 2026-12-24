import { Metadata } from 'next'
import { cache } from 'react'
import { CheckCircle2, Lock, Award } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Accordion from '@/components/ui/Accordion'
import EnrollButton from '@/components/courses/EnrollButton'
import ShareButton from '@/components/courses/ShareButton'
import NotifyForm from '@/components/courses/NotifyForm'
import MobileEnrollBar from '@/components/courses/MobileEnrollBar'
import { createPublicClient } from '@/lib/supabase/public'
import { getOpenCohort, formatCohortDates, isDraftCourse } from '@/lib/data/cohorts'
import { CATALOG, getCatalogCourse } from '@/lib/data/catalog'
import { getPublishedCourse } from '@/lib/data/courses'
import { formatInr } from '@/lib/money'
import { SITE_URL, pageMetadata, shorten } from '@/lib/site'

// Cohorts, prices and seats come from the database; refresh the cached page every minute.
export const revalidate = 60

/**
 * The built-in catalogue overlaid with what the admin panel says. Courses that exist only in
 * the database show just the details an admin entered. Null when there is no such course.
 */
const loadCourse = cache(async (slug: string) => {
  const base = getCatalogCourse(slug)
  if (!base && !/^[a-z0-9-]{3,60}$/.test(slug)) return null
  if (base && (await isDraftCourse(slug))) return null

  const row = await getPublishedCourse(slug)
  if (!base && !row) return null

  return {
    ...base,
    title: row?.title ?? base?.heading ?? base!.title,
    tagline: row?.description || base?.tagline || DEFAULT_TAGLINE,
    badge: row?.badge || base?.badge || 'Course',
    price: row?.price ?? base!.price,
    originalPrice: row?.original_price ?? null,
    instructor: row?.instructor_name || null,
  }
})

type Props = {
  params: Promise<{ slug: string }>
}

const DEFAULT_TAGLINE = 'Live online course for ECE and EEE students.'

export function generateStaticParams() {
  return CATALOG.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const course = await loadCourse(slug)
  if (!course) return { title: 'Course Not Found | Delta V' }

  return pageMetadata({
    title: `${course.title} — Live Online Course`,
    description: shorten(`${course.tagline === DEFAULT_TAGLINE ? `${course.title}.` : course.tagline} Live online course for ECE and EEE students in India, with a verifiable certificate.`),
    path: `/courses/${slug}`,
    type: 'course',
    imageTitle: course.title,
  })
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params

  const course = await loadCourse(slug)
  if (!course) notFound()

  const openCohort = await getOpenCohort(createPublicClient(), slug)
  const cohort = openCohort
    ? { id: openCohort.id, price: openCohort.price, dates: formatCohortDates(openCohort.start_date, openCohort.end_date) }
    : null
  // The price shown and charged is the cohort's; the course record is only a fallback for display.
  const price: number = openCohort?.price ?? course.price

  const formattedPrice = formatInr(price)

  const formattedOriginalPrice = course.originalPrice && course.originalPrice > price
    ? formatInr(course.originalPrice)
    : null

  const stats = [
    ['Live Sessions', course.sessions],
    ['Duration', course.duration],
    ['Hands-on Projects', course.projects],
  ].filter(([, value]) => value)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": course.title,
    "description": course.tagline,
    "url": `${SITE_URL}/courses/${slug}`,
    "provider": {
      "@type": "Organization",
      "name": "Delta V",
      "url": SITE_URL
    },
    "offers": {
      "@type": "Offer",
      "price": price.toString(),
      "priceCurrency": "INR",
      "category": "Paid",
      "url": `${SITE_URL}/courses/${slug}`,
      "availability": cohort ? "https://schema.org/InStock" : "https://schema.org/PreOrder"
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        
        {/* Breadcrumb */}
        <div className="flex items-center text-text-muted font-body text-[13px] mb-6">
          <Link href="/courses" className="hover:text-text-secondary transition-colors">Courses</Link>
          <span className="mx-2">›</span>
          <span className="text-text-secondary truncate">{course.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)] gap-12 relative">
          
          {/* LEFT COLUMN (Scrolls naturally) */}
          <div className="space-y-10">
            
            {/* Header Area */}
            <div>
              <div className="inline-block border border-orange text-orange font-mono text-[11px] px-2 py-1 uppercase tracking-wider mb-4 rounded-sm">
                [{course.badge}]
              </div>
              <h1 className="font-display font-semibold text-white text-4xl sm:text-5xl leading-tight mb-4">
                {course.title}
              </h1>
              <p className="font-body text-text-secondary text-lg sm:text-xl leading-relaxed">
                {course.tagline}
              </p>
            </div>

            {/* Instructor */}
            {course.instructor && (
              <div className="flex items-center gap-3 mt-6">
                <div className="w-10 h-10 rounded-full bg-bg-tertiary flex items-center justify-center border border-border">
                  <span className="text-orange font-display font-bold text-lg tracking-wider">DV</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-body font-medium text-white text-[14px]">{course.instructor}</span>
                  <span className="font-body text-text-secondary text-[13px]">Course instructor</span>
                </div>
              </div>
            )}

            {/* Stats Row */}
            {stats.length > 0 && (
              <div className="flex flex-wrap items-center gap-y-4 gap-x-8 border-y border-border py-5 mt-6">
                {stats.map(([label, value], idx) => (
                  <div key={label} className="flex items-center gap-x-8">
                    {idx > 0 && <div className="w-[1px] h-8 bg-border hidden sm:block"></div>}
                    <div className="flex flex-col">
                      <span className="text-white font-medium font-body text-lg">{value}</span>
                      <span className="text-text-muted font-body text-[13px] uppercase tracking-wide">{label}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* What You'll Learn */}
            {course.learnItems && (<div className="mt-12">
              <h2 className="font-mono text-orange text-sm mb-6 tracking-widest uppercase">WHAT YOU&apos;LL LEARN</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {course.learnItems.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-[16px] h-[16px] text-orange shrink-0 mt-0.5" />
                    <span className="font-body text-white text-[14px] leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>)}

            {/* Syllabus */}
            {course.syllabus ? (
              <div className="mt-12">
                <h2 className="font-mono text-orange text-sm mb-6 tracking-widest uppercase">SYLLABUS</h2>
                <Accordion items={course.syllabus} />
              </div>
            ) : (
              <p className="mt-12 font-body text-text-secondary text-[15px] leading-relaxed">
                The week-by-week plan is not published yet. <Link href="/contact" className="text-orange underline">Ask us about this course</Link>.
              </p>
            )}

            {/* On phones the enroll box is hidden, so the waitlist goes here */}
            {!cohort && (
              <div id="notify" className="lg:hidden mt-12">
                <h2 className="font-mono text-orange text-sm mb-4 tracking-widest uppercase">Next batch</h2>
                <p className="font-body text-text-secondary text-[15px] mb-4">No batch is open right now. Leave your email and we will tell you when the next one opens.</p>
                <NotifyForm courseId={slug} />
              </div>
            )}

            {/* Bottom Padding for Mobile */}
            <div className="h-24 lg:h-0"></div>
          </div>

          {/* RIGHT COLUMN (Sticky on Desktop) */}
          <div className="hidden lg:block relative">
            <div className="sticky top-24 bg-bg-secondary border border-border rounded-xl p-6 shadow-2xl">
              
              {/* Course Image Placeholder */}
              <div className="w-full aspect-video bg-bg-tertiary rounded-lg border border-border mb-6 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CiAgPHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIvPgogIDxwYXRoIGQ9Ik0wIDEwaDQwTTAgMjBoNDBNMCAzMGg0ME0xMCAwaDJwdjQwSDEweiBNMjAgMGgycHY0MEgyMHogTTMwIDBoMnB2NDBIMzB6IiBzdHJva2U9IiMzZjNmNDYiIHN0cm9rZS1vcGFjaXR5PSIwLjE1IiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] opacity-50"></div>
                <span className="relative font-mono text-orange text-sm uppercase tracking-widest">{course.badge}</span>
              </div>

              {/* Status Row */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${cohort ? 'bg-orange animate-pulse' : 'bg-text-muted'}`}></span>
                  <span className="font-body text-white text-sm">{cohort ? 'Enrollment Open' : 'Next batch to be announced'}</span>
                </div>
                {openCohort?.seatsLeft != null && (
                  <span className="font-body text-orange font-medium text-[13px]">{openCohort.seatsLeft} seats remaining</span>
                )}
              </div>
              {cohort && (
                <p className="font-body text-text-secondary text-[13px] -mt-2 mb-2">
                  Next batch: {cohort.dates}{openCohort?.schedule_text ? ` · ${openCohort.schedule_text}` : ''}
                </p>
              )}

              <div className="w-full h-[1px] bg-border my-4"></div>

              {/* Pricing */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="font-display font-semibold text-white text-3xl">{formattedPrice}</span>
                {formattedOriginalPrice && (
                  <span className="font-body text-text-muted text-sm line-through">{formattedOriginalPrice}</span>
                )}
              </div>

              {/* Enroll Button */}
              {cohort ? (
                <EnrollButton slug={slug} cohort={cohort} courseTitle={course.title} duration={course.duration} />
              ) : (
                <>
                  <p className="font-body text-text-secondary text-[13px] mb-3">Leave your email and we will tell you when the next batch opens.</p>
                  <NotifyForm courseId={slug} />
                </>
              )}

              <div className="mt-4 flex items-center justify-center gap-1.5 text-text-muted font-body text-[12px]">
                <Lock className="w-3.5 h-3.5" />
                <span>Secure payment · Razorpay · UPI / Cards / EMI</span>
              </div>

              <div className="w-full h-[1px] bg-border my-6"></div>

              {/* Extras */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Award className="w-[16px] h-[16px] text-orange" />
                  <span className="font-body text-text-secondary text-[13px]">Certificate of Completion issued</span>
                </div>
                
                <ShareButton title={course.title} />
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Mobile Fixed Bottom Bar */}
      <MobileEnrollBar slug={slug} cohort={cohort} seatsLeft={openCohort?.seatsLeft ?? null} displayPrice={price} courseTitle={course.title} duration={course.duration} />
    </>
  )
}
