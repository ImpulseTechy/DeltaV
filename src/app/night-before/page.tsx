import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import RoadmapArt from '@/components/art/RoadmapArt'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { SHEET_IDS } from '@/lib/roadmaps/sheets'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Night-Before Interview Sheets for ECE and EEE',
  description: 'Two pages to read the evening before an interview: key facts, circuits to draw, one program, likely questions with answers and one fault to solve. For 8 core jobs.',
  path: '/night-before',
})

export default function NightBeforePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Night before', path: '/night-before' }]} />
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl">The night before your interview</h1>
      <p className="mt-4 font-body text-lg leading-relaxed text-text-body">
        Two pages for each job: 10 facts, 3 drawings, 1 program, 10 questions, 1 fault, and what to say about your project. Free with sign-in.
      </p>
      <ul className="mt-8 space-y-3">
        {SHEET_IDS.map((id) => (
          <li key={id}>
            <Link href={`/night-before/${id}`} className="group flex items-center gap-4 rounded-xl border border-border bg-bg-secondary p-3 pr-4 transition hover:border-border-light hover:shadow-md">
              <RoadmapArt id={id} className="w-20 sm:w-24" />
              <span className="min-w-0 flex-1 font-display text-base font-semibold text-text-primary">{ROADMAPS[id].title}</span>
              <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
