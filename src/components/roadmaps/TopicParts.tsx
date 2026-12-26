import React from 'react'
import { ExternalLink, BookOpen, Video, FileText, PlayCircle, Book, FlaskConical, GraduationCap, Wrench } from 'lucide-react'
import type { Resource, ResourceKind, SkillDifficulty } from '@/types/skills'

export const DifficultyBadge = ({ difficulty }: { difficulty: SkillDifficulty }) => {
  const colors = {
    Beginner: 'text-success bg-success/10 border-success/20',
    Intermediate: 'text-warning bg-warning/10 border-warning/20',
    Advanced: 'text-danger bg-danger/10 border-danger/20',
  }
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider border ${colors[difficulty]}`}>
      {difficulty}
    </span>
  )
}

const KINDS: Record<ResourceKind, { label: string; icon: React.ElementType }> = {
  lab: { label: 'Lab', icon: FlaskConical },
  simulator: { label: 'Simulator', icon: PlayCircle },
  course: { label: 'Course', icon: GraduationCap },
  video: { label: 'Video', icon: Video },
  guide: { label: 'Guide', icon: BookOpen },
  docs: { label: 'Reference', icon: FileText },
  book: { label: 'Book', icon: Book },
  tool: { label: 'Tool', icon: Wrench },
}

export const ResourceCard = ({ kind, title, source, url }: Resource) => {
  const { label, icon: Icon } = KINDS[kind]
  return (
    <a
      href={url} target="_blank" rel="noopener noreferrer"
      className="group flex items-center gap-3 p-3 rounded-lg bg-bg-secondary border border-border-subtle hover:border-accent transition-colors"
    >
      <span className="shrink-0 w-10 h-10 rounded bg-bg-raised flex items-center justify-center text-text-secondary group-hover:text-accent transition-colors">
        <Icon className="w-5 h-5" />
      </span>
      <span className="flex flex-col flex-grow min-w-0">
        <span className="font-semibold text-[14px] text-text-primary leading-snug">{title}</span>
        <span className="text-[12px] text-text-secondary mt-0.5">{label} · {source}</span>
      </span>
      <ExternalLink className="shrink-0 w-4 h-4 text-text-secondary group-hover:text-accent transition-colors" />
    </a>
  )
}

export const BulletList = ({ items, icon: Icon }: { items: string[], icon: React.ElementType }) => (
  <ul className="space-y-3">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-3 text-[14px] text-text-body font-body leading-relaxed">
        <Icon className="w-4 h-4 text-accent mt-1 shrink-0" />
        <span className="min-w-0 break-words">{item}</span>
      </li>
    ))}
  </ul>
)
