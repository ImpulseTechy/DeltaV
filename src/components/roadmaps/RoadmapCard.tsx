import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'
import RoadmapArt from '@/components/art/RoadmapArt'
import LinkArrow from '@/components/ui/LinkArrow'

interface RoadmapCardProps {
  id: string
  title: string
  summary: string
  /** Steps and hours, or the student's progress. */
  note?: string
  started?: boolean
}

export default function RoadmapCard({ id, title, summary, note, started }: RoadmapCardProps) {
  return (
    <Link href={`/roadmaps/${id}`} className="group flex h-full items-center gap-4 rounded-xl border border-border bg-bg-secondary p-3 pr-4 transition hover:border-border-light hover:shadow-md">
      <RoadmapArt id={id} className="w-24 self-start sm:w-28" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-semibold leading-snug text-text-primary">{title}</span>
        <span className="mt-0.5 block font-body text-sm leading-relaxed text-text-secondary">{summary}</span>
        {note && <span className={clsx('mt-1 block font-body text-[13px]', started ? 'font-medium text-success' : 'text-text-muted')}>{note}</span>}
      </span>
      <LinkArrow>
        <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
      </LinkArrow>
    </Link>
  )
}
