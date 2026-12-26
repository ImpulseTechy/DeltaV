import Link from 'next/link'
import JobQuiz from '@/components/roadmaps/JobQuiz'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { QUIZ, QUIZ_JOBS } from '@/lib/roadmaps/quiz'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Which Core Job Fits You? ECE and EEE Quiz',
  description: `Not sure what to do after ECE or EEE? Answer ${QUIZ.length} short questions and get two core jobs to look at first, each with a free roadmap. No sign-in.`,
  path: '/find-your-roadmap',
})

export default function FindYourRoadmapPage() {
  const jobs = Object.fromEntries(QUIZ_JOBS.map((id) => [id, { title: ROADMAPS[id].title, summary: ROADMAPS[id].summary }]))
  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Roadmaps', path: '/roadmaps' }, { name: 'Find yours', path: '/find-your-roadmap' }]} />
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl">Don’t know which job yet?</h1>
      <p className="mt-4 font-body text-lg leading-relaxed text-text-body">
        {QUIZ.length} questions, 1 minute. There are no wrong answers. Or <Link href="/roadmaps" className="text-accent underline">see all roadmaps</Link>.
      </p>
      <JobQuiz jobs={jobs} />
    </div>
  )
}
