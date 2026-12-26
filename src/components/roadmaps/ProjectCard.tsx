import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import RoadmapArt from '@/components/art/RoadmapArt'

export interface ProjectSummary {
  id: string
  title: string
  summary: string
  level: string
  hours: number
}

export default function ProjectCard({ id, title, summary, level, hours }: ProjectSummary) {
  return (
    <Link href={`/projects/${id}`} className="group flex h-full items-center gap-4 rounded-xl border border-border bg-bg-secondary p-3 pr-4 transition hover:border-border-light hover:shadow-md">
      <RoadmapArt id={id} className="w-20 self-start sm:w-28" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-semibold leading-snug text-text-primary">{title}</span>
        <span className="mt-0.5 block font-body text-sm leading-relaxed text-text-secondary">{summary}</span>
        <span className="mt-1 block font-body text-[13px] text-text-muted">{level} · about {hours} hours</span>
      </span>
      <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
    </Link>
  )
}
