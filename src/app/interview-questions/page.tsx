import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import RoadmapArt from '@/components/art/RoadmapArt'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { INTERVIEW_PAGES, LAB_INTERVIEW_GUIDES, interviewPage } from '@/lib/roadmaps/topicPages'
import { LAB_URL, pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Core Engineering Interview Questions',
  description: 'Free interview questions with answers for ECE and EEE freshers: embedded systems, VLSI, electronics, IoT, PCB design, robotics, PLC and automation.',
  path: '/interview-questions',
  type: 'interview',
})

const card = 'group flex items-center justify-between gap-4 h-full rounded-xl border border-border bg-bg-secondary p-3 pr-4 transition hover:border-border-light hover:shadow-md'

export default function InterviewIndexPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-24">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Interview questions', path: '/interview-questions' }]} />
      <h1 className="mt-6 font-display text-3xl md:text-4xl font-bold leading-tight text-text-primary">Interview questions for core engineering jobs</h1>
      <p className="mt-4 max-w-2xl font-body text-lg leading-relaxed text-text-body">
        Questions with short, clear answers for ECE and EEE students and freshers. Pick your field.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {Object.keys(INTERVIEW_PAGES).map((slug) => {
          const { name, count, roadmap } = interviewPage(slug)!
          return (
            <li key={slug}>
              <Link href={`/interview-questions/${slug}`} className={card}>
                <RoadmapArt id={roadmap.id} className="w-20" />
                <span className="flex-1">
                  <span className="block font-display text-base font-semibold text-text-primary">{name}</span>
                  <span className="font-body text-sm text-text-secondary">{count} questions with answers</span>
                </span>
                <ArrowRight className="shrink-0 w-5 h-5 text-accent" />
              </Link>
            </li>
          )
        })}
      </ul>
      <h2 className="mt-14 font-display text-xl font-semibold text-text-primary">Electrical and automation</h2>
      <p className="mt-2 font-body text-[15px] text-text-secondary">These guides are on DeltaV Lab, where you can also practise the circuits.</p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {LAB_INTERVIEW_GUIDES.map(({ title, path }) => (
          <li key={path}>
            <a href={`${LAB_URL}/resources/${path}/`} className={card}>
              <span className="p-1.5 font-display text-base font-semibold text-text-primary">{title}</span>
              <ExternalLink className="shrink-0 w-5 h-5 text-accent" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
