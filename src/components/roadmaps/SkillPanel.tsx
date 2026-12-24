import Link from 'next/link'
import React, { useState } from 'react'
import {
  X, CheckCircle, ExternalLink, BookOpen, Video, FileText, ChevronDown, ChevronRight,
  ArrowRight, PlayCircle, Book, Lightbulb, PenTool, Clock, FlaskConical, GraduationCap, Wrench,
} from 'lucide-react'
import type { Resource, ResourceKind, Skill, SkillDifficulty } from '@/types/skills'

type TopicLink = { id: string; title: string; done: boolean }

interface SkillPanelProps {
  skill: Skill
  isDone: boolean
  onDoneChange: (done: boolean) => void
  onClose: () => void
  onOpenTopic: (topicId: string) => void
  /** The topics this one builds on. */
  learnFirst: TopicLink[]
  /** The next unfinished step of the roadmap. */
  next: { name: string; open: () => void } | null
  /** Set for visitors who are not signed in: their progress stays in this browser. */
  signInHref?: string
}

const Section = ({ title, children, defaultOpen = true }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  return (
    <section className="shrink-0 mb-6 border border-[#27272A] rounded-xl bg-[#121212] overflow-hidden">
      <h3><button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full px-5 py-4 flex items-center justify-between text-left bg-[#18181B] hover:bg-[#27272A] transition-colors focus-visible:-outline-offset-2"
      >
        <span className="font-display text-[16px] font-semibold text-white tracking-wide">{title}</span>
        <ChevronDown className={`w-4 h-4 text-[#A1A1AA] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button></h3>
      {isOpen && (
        <div className="p-5 border-t border-[#27272A]">
          {children}
        </div>
      )}
    </section>
  )
}

const DifficultyBadge = ({ difficulty }: { difficulty: SkillDifficulty }) => {
  const colors = {
    Beginner: 'text-[#4ADE80] bg-[#4ADE80]/10 border-[#4ADE80]/20',
    Intermediate: 'text-[#FBBF24] bg-[#FBBF24]/10 border-[#FBBF24]/20',
    Advanced: 'text-[#F87171] bg-[#F87171]/10 border-[#F87171]/20',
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

const ResourceCard = ({ kind, title, source, url }: Resource) => {
  const { label, icon: Icon } = KINDS[kind]
  return (
    <a
      href={url} target="_blank" rel="noopener noreferrer"
      className="group flex items-center gap-3 p-3 rounded-lg bg-[#1A1A1A] border border-[#27272A] hover:border-orange transition-colors"
    >
      <span className="shrink-0 w-10 h-10 rounded bg-[#27272A] flex items-center justify-center text-[#A1A1AA] group-hover:text-orange transition-colors">
        <Icon className="w-5 h-5" />
      </span>
      <span className="flex flex-col flex-grow min-w-0">
        <span className="font-semibold text-[14px] text-white leading-snug">{title}</span>
        <span className="text-[12px] text-[#A1A1AA] mt-0.5">{label} · {source}</span>
      </span>
      <ExternalLink className="shrink-0 w-4 h-4 text-[#A1A1AA] group-hover:text-orange transition-colors" />
    </a>
  )
}

const BulletList = ({ items, icon: Icon }: { items: string[], icon: React.ElementType }) => (
  <ul className="space-y-3">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-3 text-[14px] text-[#D4D4D8] font-body leading-relaxed">
        <Icon className="w-4 h-4 text-orange mt-1 shrink-0" />
        <span className="min-w-0 break-words">{item}</span>
      </li>
    ))}
  </ul>
)

export default function SkillPanel({
  skill, isDone, onDoneChange, onClose, onOpenTopic, learnFirst, next, signInHref,
}: SkillPanelProps) {
  const labs = skill.resources.filter((r) => r.kind === 'lab')
  const others = skill.resources.filter((r) => r.kind !== 'lab')

  return (
    <div className="h-full bg-[#0D0D0D] flex flex-col">
      <div className="flex-none p-6 border-b border-[#27272A] bg-[#0D0D0D] flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2 min-w-0">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">{skill.title}</h2>
          <div className="flex items-center gap-3 mt-1">
            <DifficultyBadge difficulty={skill.difficulty} />
            <span className="flex items-center gap-1.5 font-mono text-[12px] text-[#A1A1AA]">
              <Clock className="w-3.5 h-3.5" /> about {skill.hours} hours
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 p-2 text-[#A1A1AA] hover:text-white bg-[#1A1A1A] border border-[#27272A] transition-colors rounded-full hover:bg-[#27272A]" aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* The key starts each topic at the top, with its sections in their first state. */}
      <div key={skill.id} className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col custom-scrollbar">
        {learnFirst.length > 0 && (
          <div className="shrink-0 mb-6">
            <h3 className="font-body text-sm font-semibold text-[#A1A1AA] mb-3">Learn first</h3>
            <div className="flex flex-wrap gap-2">
              {learnFirst.map(({ id, title, done }) => (
                <button
                  key={id}
                  onClick={() => onOpenTopic(id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-orange text-white text-[13px] font-medium transition-colors"
                >
                  {done && <CheckCircle aria-label="Done:" className="w-4 h-4 text-[#4ADE80]" />} {title}
                </button>
              ))}
            </div>
          </div>
        )}

        <Section title="Overview">
          <p className="font-body text-[15px] text-[#D4D4D8] leading-relaxed mb-4">{skill.description}</p>
          <div className="p-4 bg-[#1A1A1A] rounded-lg border border-[#27272A]">
            <h4 className="flex items-center gap-2 font-display text-[13px] font-semibold text-orange uppercase tracking-wider mb-2">
              <Lightbulb className="w-4 h-4" /> Why learn this?
            </h4>
            <p className="font-body text-[14px] text-[#D4D4D8] leading-relaxed">{skill.whyLearnThis}</p>
          </div>
        </Section>

        <Section title="After this you can">
          <BulletList items={skill.learningOutcomes} icon={CheckCircle} />
        </Section>

        <Section title="Key points">
          <BulletList items={skill.keyPoints} icon={ChevronRight} />
        </Section>

        {labs.length > 0 && (
          <Section title="Practise on DeltaV Lab">
            <p className="font-body text-[13px] text-[#A1A1AA] leading-relaxed mb-4">
              Wire and test real circuits in your browser. It prepares you for real equipment but does not replace supervised practice.
            </p>
            <div className="flex flex-col gap-3">
              {labs.map((r) => <ResourceCard key={r.url} {...r} />)}
            </div>
          </Section>
        )}

        <Section title="Practice">
          <BulletList items={skill.exercises} icon={PenTool} />
          <div className="mt-5 p-4 bg-[#1A1A1A] rounded-lg border border-[#27272A]">
            <h4 className="font-display text-[13px] font-semibold text-orange uppercase tracking-wider mb-2">Project: {skill.project.title}</h4>
            <p className="font-body text-[14px] text-[#D4D4D8] leading-relaxed">{skill.project.description}</p>
          </div>
        </Section>

        <Section title="Interview questions">
          <div className="flex flex-col gap-3">
            {skill.questions.map(({ question, answer }) => (
              <details key={question} className="group p-4 bg-[#1A1A1A] border border-[#27272A] rounded-lg">
                <summary className="flex items-start justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-semibold text-[14px] text-white leading-snug">
                  {question}
                  <ChevronDown className="shrink-0 w-4 h-4 mt-0.5 text-[#A1A1AA] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-[14px] text-[#D4D4D8] leading-relaxed">{answer}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section title="Learn from">
          <div className="flex flex-col gap-3">
            {others.map((r) => <ResourceCard key={r.url} {...r} />)}
          </div>
        </Section>
      </div>

      <div className="flex-none p-4 md:px-6 border-t border-[#27272A] bg-[#0D0D0D]">
        {isDone ? (
          <>
            <div className="flex items-center justify-between gap-3 font-body text-[14px]">
              <span className="flex items-center gap-2 font-semibold text-[#4ADE80]"><CheckCircle className="w-5 h-5" /> Done</span>
              <button onClick={() => onDoneChange(false)} className="py-1 text-[#A1A1AA] underline hover:text-white">Mark as not done</button>
            </div>
            <button
              onClick={next ? next.open : onClose}
              className="mt-3 w-full py-3.5 px-4 rounded-xl font-body font-bold text-[15px] flex items-center justify-center gap-2 transition-colors bg-orange hover:bg-orange-light text-black"
            >
              {next ? <>Next: {next.name} <ArrowRight className="shrink-0 w-4 h-4" /></> : 'Roadmap finished'}
            </button>
          </>
        ) : (
          <button
            onClick={() => onDoneChange(true)}
            className="w-full py-3.5 rounded-xl font-body font-bold text-[15px] flex items-center justify-center gap-2 transition-colors bg-orange hover:bg-orange-light text-black"
          >
            <CheckCircle className="w-5 h-5" /> Mark as done
          </button>
        )}
        {isDone && signInHref && (
          <p className="mt-3 text-center font-body text-[13px] text-[#A1A1AA]">
            Saved in this browser. <Link href={signInHref} className="text-orange underline">Sign in</Link> to keep it on every device.
          </p>
        )}
      </div>
    </div>
  )
}
