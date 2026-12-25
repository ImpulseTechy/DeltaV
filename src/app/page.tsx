import React from 'react'
import Button from '@/components/ui/Button'
import CourseCard from '@/components/ui/CourseCard'
import SectionHeading from '@/components/ui/SectionHeading'
import Link from 'next/link'
import { Wifi, Cpu, Plane, Satellite, FlaskConical } from 'lucide-react'
import { publishable } from '@/lib/content/placeholder'
import { FEATURED_SLUGS } from '@/lib/data/catalog'
import { getCourseCards } from '@/lib/data/courseCards'
import { ROADMAPS } from '@/lib/roadmaps/data'
import JsonLd from '@/components/seo/JsonLd'
import { CONTACT_EMAIL, LAB_URL, ORGANIZATION, SITE_URL, SOCIAL_URLS, pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Free ECE/EEE Roadmaps, Virtual Lab & Workshops',
  description: 'Free career roadmaps, a virtual electrical lab and hands-on college workshops for ECE and EEE students in India. Live courses are coming soon.',
  path: '/',
})

// Featured batch dates and prices come from the database.
export const revalidate = 60

export default async function Home() {
  const courses = await getCourseCards()
  const featuredCourses = courses.filter((c) => FEATURED_SLUGS.includes(c.slug))

  const topics = [
    {
      id: 'WS-01',
      slug: 'iot-esp32',
      icon: Wifi,
      title: 'IoT with ESP32',
      desc: 'Sensors, MQTT, cloud dashboards. Fully hands-on.'
    },
    {
      id: 'WS-02',
      slug: 'robotics-embedded',
      icon: Cpu,
      title: 'MicroPython & Hardware Control',
      desc: '[PLACEHOLDER — content pending]'
    },
    {
      id: 'WS-03',
      slug: 'idea-to-product',
      icon: Cpu,
      title: 'Idea to Product: Rapid Prototyping with IoT',
      desc: 'Students build a personalised Desktop Companion Robot. From idea to a working device, start to finish.'
    },
    {
      id: 'WS-04',
      slug: 'drone-workshop',
      icon: Plane,
      title: 'Drone Workshop',
      desc: 'Build and fly a small ESP32-based learning drone, controlled with Python.'
    },
    {
      id: 'WS-05',
      slug: 'build-your-own-satellite',
      icon: Satellite,
      title: 'Build Your Own Satellite (Flagship)',
      desc: 'Build a functional CubeSat and work with a real ground station setup.',
      isFlagship: true
    }
  ]

  const renderText = (text: string) => publishable(text)

  const steps = [
    {
      num: '01',
      title: 'Pick a roadmap',
      desc: 'Choose the career you want. The roadmap shows what to learn first and what comes next.'
    },
    {
      num: '02',
      title: 'Learn and practise',
      desc: 'Every topic has key points, a project, interview questions and links. Wire real circuits in DeltaV Lab.'
    },
    {
      num: '03',
      title: 'Track your progress',
      desc: 'Mark topics complete to unlock the next ones. Sign in for free to keep your progress on every device.'
    }
  ]

  return (
    <div className="flex flex-col w-full bg-bg-primary">
      <JsonLd data={{
        '@graph': [
          {
            ...ORGANIZATION,
            alternateName: 'DeltaV',
            description: metadata.description,
            logo: `${SITE_URL}/icon.png`,
            email: CONTACT_EMAIL,
            parentOrganization: { '@type': 'Organization', name: 'Orbital Research Lab' },
            sameAs: Object.values(SOCIAL_URLS),
          },
          { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Delta V', alternateName: 'DeltaV', url: SITE_URL, inLanguage: 'en', publisher: { '@id': ORGANIZATION['@id'] } },
        ],
      }} />
      {/* HERO */}
      <section 
        className="relative w-full min-h-[90vh] flex items-center py-20 border-b border-border bg-[#121212]"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(63, 63, 70, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(63, 63, 70, 0.15) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      >
        {/* Giant Watermark Delta */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden select-none">
          <span className="font-display font-bold text-[#FF6B00] opacity-[0.04] text-[60vw] leading-none">
            Δ
          </span>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          <div className="max-w-[860px] mx-auto flex flex-col items-center">
            {/* Small tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 border border-orange/20 bg-orange-dim text-orange font-mono text-[11px] rounded mb-6 uppercase tracking-wider select-none">
              ECE/EEE Engineering Education
            </div>

            {/* Heading */}
            <h1 className="font-display text-4xl sm:text-6xl md:text-[4rem] text-white tracking-tight uppercase leading-[1.05] font-semibold mb-6">
              Stop Studying Theory.<br />
              <span className="text-orange">Start Building Systems.</span>
            </h1>

            {/* Subheading */}
            <p className="font-body text-[#A1A1AA] text-base sm:text-lg max-w-[600px] leading-[1.7] mb-8">
              Free career roadmaps and a virtual electrical lab for ECE and EEE students. Live courses are coming soon.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button variant="primary" size="lg" href="/roadmaps" className="px-8">
                Start a Free Roadmap →
              </Button>
              <Button variant="ghost" size="lg" href={LAB_URL} className="px-8">
                Open DeltaV Lab
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FREE TO USE NOW */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border" id="roadmaps">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="FREE, OPEN NOW"
            title="Pick the engineer you want to become."
            subtitle="Each roadmap shows what to learn, in what order, with projects and interview questions."
          />

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(ROADMAPS).map(([slug, roadmap]) => (
              <li key={slug}>
                <Link
                  href={`/roadmaps/${slug}`}
                  className="group flex items-center justify-between gap-4 h-full bg-[#1A1A1A] border border-border rounded-lg px-5 py-4 transition-colors hover:border-orange/60 hover:bg-[#1E1E1E]"
                >
                  <span className="font-display text-white text-lg font-semibold leading-snug group-hover:text-orange-light transition-colors">{roadmap.title}</span>
                  <span className="shrink-0 font-mono text-xs text-[#A1A1AA]">{roadmap.stages.length} stages</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 bg-[#1A1A1A] border border-orange/40 rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-2xl">
              <FlaskConical className="w-7 h-7 text-orange shrink-0 mt-1" />
              <div>
                <h3 className="font-display text-white text-2xl font-semibold mb-2">DeltaV Lab</h3>
                <p className="font-body text-[#A1A1AA] text-sm leading-relaxed">
                  Wire motor starters, switchgear, drives and PLC panels in your browser, then press Simulate to see if they work. Free, and the Motor Control Lab opens without signing in.
                </p>
              </div>
            </div>
            <Button variant="ghost" size="lg" href={LAB_URL} className="shrink-0">Open DeltaV Lab →</Button>
          </div>

          <p className="mt-6 font-body text-[15px] text-[#A1A1AA]">
            Preparing for a job? Practise with free <Link href="/interview-questions" className="text-orange underline">interview questions and answers</Link>, or look up any of our <Link href="/topics" className="text-orange underline">topic notes</Link>.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="HOW IT WORKS"
            title="How to use Delta V"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-6">
            {steps.map((step, idx) => (
              <div key={idx} className="relative pl-6 pt-20 border-l border-border/30">
                {/* Watermark Number */}
                <div aria-hidden="true" className="absolute top-0 left-4 font-display text-7xl font-bold text-orange opacity-25 leading-none select-none z-0">
                  {step.num}
                </div>
                {/* Content */}
                <div className="relative z-10">
                  <h3 className="font-body font-bold text-white text-lg mb-2">
                    {step.title}
                  </h3>
                  <p className="font-body text-[13px] text-[#A1A1AA] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border" id="courses">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="COURSES"
            title={featuredCourses.some((course) => course.batch) ? 'Learn live with us.' : 'Live courses are coming.'}
            subtitle="Leave your email on a course and we will tell you when it opens."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <CourseCard key={course.slug} {...course} />
            ))}
          </div>
          <div className="mt-8">
            <Button variant="text" href="/courses">See all courses →</Button>
          </div>
        </div>
      </section>

      {/* WORKSHOP TOPICS STRIP */}
      <section className="py-20 md:py-28 bg-[#121212] border-b border-border" id="workshop-topics">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            label="FOR COLLEGES"
            title="We come to your college. Your students build real things."
            subtitle="Book a workshop. We handle equipment, delivery, and instruction."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topics.map((topic, index) => {
              const IconComponent = topic.icon
              return (
                <div 
                  key={index}
                  className={`group flex flex-col bg-[#1A1A1A] border rounded-lg p-5 transition-all duration-300 min-h-[220px] hover:-translate-y-1 hover:bg-[#1E1E1E] ${
                    topic.isFlagship ? 'border-orange hover:border-orange-light shadow-[0_0_15px_rgba(255,107,0,0.1)] hover:shadow-[0_0_25px_rgba(255,107,0,0.25)]' : 'border-border hover:border-orange/60 hover:shadow-[0_0_20px_rgba(255,107,0,0.1)]'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className="font-mono text-[10px] text-text-muted tracking-wider flex items-center gap-2">
                      [{topic.id}]
                      {topic.isFlagship && <span className="text-orange bg-orange/10 px-1.5 py-0.5 rounded">[FLAGSHIP]</span>}
                    </span>
                    <IconComponent className="w-6 h-6 text-orange transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <h3 className="font-display text-white text-[1.2rem] uppercase font-semibold mb-2 transition-colors duration-300 group-hover:text-orange-light">
                    {renderText(topic.title)}
                  </h3>
                  <p className="font-body text-[13px] text-[#A1A1AA] leading-relaxed mb-6">
                    {renderText(topic.desc)}
                  </p>
                  <div className="mt-auto pt-2">
                    <Button variant="text" size="sm" href={`/workshops/${topic.slug}`}>
                      View Details →
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="w-full bg-[#1A1A1A] border-t-4 border-orange py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl text-white font-semibold uppercase tracking-tight mb-2">
                Are you a college coordinator?
              </h2>
              <p className="font-body text-[#A1A1AA] text-sm leading-relaxed">
                Get a hands-on workshop for your students. Free for eligible colleges. We handle everything.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Button variant="primary" size="lg" href="/book-workshop" className="px-8">
                Book a Workshop →
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
