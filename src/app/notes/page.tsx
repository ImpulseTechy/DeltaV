import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import RoadmapArt from '@/components/art/RoadmapArt'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { NOTES_IDS, getNotes } from '@/lib/notes/notes'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Free Short Notes for ECE and EEE Students',
  description: 'Short revision notes with formulas and key facts for automation, embedded, IoT, electronics, PCB, VLSI, robotics and computer vision. Free PDF, no sign-in.',
  path: '/notes',
})

export default function NotesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Short notes', path: '/notes' }]} />
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl">Short notes</h1>
      <p className="mt-4 font-body text-lg leading-relaxed text-text-body">
        The facts and formulas worth remembering, a few pages for each roadmap. Read them here or save the PDF. No sign-in.
      </p>
      <ul className="mt-8 space-y-3">
        {NOTES_IDS.map((id) => {
          const { title, parts } = getNotes(id)!
          return (
            <li key={id}>
              <Link href={`/notes/${id}`} className="group flex items-center gap-4 rounded-xl border border-border bg-bg-secondary p-3 pr-4 transition hover:border-border-light hover:shadow-md">
                <RoadmapArt id={id} className="w-20 sm:w-24" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-semibold text-text-primary">{title}</span>
                  <span className="mt-0.5 block font-body text-sm text-text-secondary">{parts.flatMap((p) => p.topics).length} topics</span>
                </span>
                <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
