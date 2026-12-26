import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { INTERVIEW_PAGES, LAB_INTERVIEW_GUIDES, interviewPage } from '@/lib/roadmaps/topicPages'
import { LAB_URL, pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Core Engineering Interview Questions',
  description: 'Free interview questions with answers for ECE and EEE freshers: embedded systems, VLSI, electronics, IoT, PCB design, robotics, PLC and automation.',
  path: '/interview-questions',
  type: 'interview',
})

const card = 'group flex items-center justify-between gap-4 h-full rounded-lg border border-border bg-bg-secondary px-5 py-4 hover:border-accent transition-colors'

export default function InterviewIndexPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Interview questions', path: '/interview-questions' }]} />
      <h1 className="mt-6 font-display text-4xl md:text-5xl font-semibold leading-tight text-text-primary">Interview questions for core engineering jobs</h1>
      <p className="mt-4 max-w-2xl font-body text-lg leading-relaxed text-text-body">
        Questions with short, clear answers for ECE and EEE students and freshers. Pick your field.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {Object.keys(INTERVIEW_PAGES).map((slug) => {
          const { name, count } = interviewPage(slug)!
          return (
            <li key={slug}>
              <Link href={`/interview-questions/${slug}`} className={card}>
                <span>
                  <span className="block font-display text-lg font-semibold text-text-primary">{name}</span>
                  <span className="font-body text-sm text-text-secondary">{count} questions with answers</span>
                </span>
                <ArrowRight className="shrink-0 w-5 h-5 text-accent" />
              </Link>
            </li>
          )
        })}
      </ul>
      <h2 className="mt-14 font-display text-2xl font-semibold text-text-primary">Electrical and automation</h2>
      <p className="mt-2 font-body text-[15px] text-text-secondary">These guides are on DeltaV Lab, where you can also practise the circuits.</p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {LAB_INTERVIEW_GUIDES.map(({ title, path }) => (
          <li key={path}>
            <a href={`${LAB_URL}/resources/${path}/`} className={card}>
              <span className="font-display text-lg font-semibold text-text-primary">{title}</span>
              <ExternalLink className="shrink-0 w-5 h-5 text-accent" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
