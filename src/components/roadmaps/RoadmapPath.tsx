'use client'

import React, { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Check, ChevronDown, ChevronRight, Flag } from 'lucide-react'
import { clsx } from 'clsx'

import ProjectCard, { type ProjectSummary } from './ProjectCard'
import SkillPanel from './SkillPanel'
import RoadmapArt from '@/components/art/RoadmapArt'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import type { CareerPath, RoadmapStage, Skill } from '@/types/skills'
import { nextStep, roadmapSteps, stageSteps, studyHours } from '@/lib/roadmaps/steps'
import {
  importGuestProgress, readGuestTopics, toDbStatus,
  type Progress, type SavedStatus,
} from '@/lib/roadmaps/progress'

interface RoadmapPathProps {
  roadmap: CareerPath
  /** The content of this roadmap's topics. */
  skills: Skill[]
  /** The projects its stages name. */
  projects: ProjectSummary[]
  /** The signed-in student's progress from their account. */
  savedProgress: Progress
  userLoggedIn: boolean
  breadcrumbs: React.ReactNode
  /** Shown before the path: what the job is, or what to know first. */
  intro?: React.ReactNode
  /** What to do after the last stage, in order. */
  getReady: { title: string; text: string; href: string }[]
}

const rowId = (topicId: string) => `topic-${topicId}`
const has = (stage: RoadmapStage, id: string) => stage.topics.includes(id) || !!stage.pickOne?.includes(id)

/**
 * A roadmap as one path from top to bottom: numbered stages, each with its topics in order.
 * Anyone, search engines included, sees the path. Opening or ticking a topic needs an account.
 */
export default function RoadmapPath({ roadmap, skills, projects, savedProgress, userLoggedIn, breadcrumbs, intro, getReady }: RoadmapPathProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [progress, setProgress] = useState<Progress>(savedProgress)
  const [openId, setOpenId] = useState<string | null>(null)
  // Stages the student opened or closed. The others follow their progress: only the current one is open.
  const [unfolded, setUnfolded] = useState<Record<number, boolean>>({})

  const unfoldStageOf = (id: string) => {
    const stage = roadmap.stages.findIndex((s) => has(s, id))
    setUnfolded((current) => (current[stage] ? current : { ...current, [stage]: true }))
  }

  const skillOf = (id: string) => skills.find((s) => s.id === id)!
  const isDone = (id: string) => progress[id] === 'completed'

  // Pages loaded ahead of a click still show the old step counts, so load them again on the way out.
  const savedSomething = useRef(false)
  useEffect(() => () => { if (savedSomething.current) router.refresh() }, [router])

  // Progress made in this browser before roadmaps needed an account. Finished topics win over the saved copy.
  useEffect(() => {
    const guest = readGuestTopics(roadmap.skills)
    if (Object.keys(guest).length === 0) return
    // localStorage is only readable after mount (not during SSR), so this sync must run in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress((current) => {
      const merged = { ...current }
      for (const [id, status] of Object.entries(guest)) {
        if (status === 'completed' || !merged[id]) merged[id] = status
      }
      return merged
    })
    if (userLoggedIn) {
      importGuestProgress()
        .then((moved) => { if (moved) savedSomething.current = true })
        .catch((e) => console.error('Could not sync roadmap progress:', e))
    }
  }, [roadmap.skills, userLoggedIn])

  // A shared link such as ?skill=mqtt opens that topic.
  useEffect(() => {
    const linked = new URLSearchParams(window.location.search).get('skill')
    if (!userLoggedIn || !linked || !roadmap.skills.includes(linked)) return
    // The panel is drawn into document.body, which does not exist during SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpenId(linked)
    setUnfolded((current) => ({ ...current, [roadmap.stages.findIndex((s) => has(s, linked))]: true }))
  }, [roadmap.skills, roadmap.stages, userLoggedIn])

  /** Signs in first, then comes back to the topic. */
  const signInFor = (id: string) => router.push(`/auth?next=${encodeURIComponent(`/roadmaps/${roadmap.id}?skill=${id}`)}`)

  const openTopic = (id: string) => {
    if (!userLoggedIn) return signInFor(id)
    setOpenId(id)
    window.history.replaceState(null, '', `?skill=${id}`)
  }

  /** Closes the panel and returns to a topic in the list, which may not be the one it was opened from. */
  const closeAt = (id: string) => {
    flushSync(() => {
      setOpenId(null)
      unfoldStageOf(id)
    })
    window.history.replaceState(null, '', window.location.pathname)
    const row = document.getElementById(rowId(id))
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: 'center' })
  }

  /** Opens the topic, or shows the options when the student has to pick one. */
  const goTo = (ids: string[]) => (ids.length === 1 ? openTopic(ids[0]) : closeAt(ids[0]))

  const setDone = async (id: string, done: boolean) => {
    if (!userLoggedIn) return signInFor(id)
    const status: SavedStatus = done ? 'completed' : 'in_progress'
    const previous = progress[id]
    unfoldStageOf(id) // Finishing a stage must not fold it under the student's finger.
    setProgress((current) => ({ ...current, [id]: status }))

    savedSomething.current = true
    const saved = await fetch('/api/roadmaps/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roadmapSlug: roadmap.id, nodeId: id, status: toDbStatus(status) }),
    }).then((res) => res.ok, () => false)
    if (!saved) {
      setProgress((current) => ({ ...current, [id]: previous ?? 'in_progress' }))
      toast('Could not save your progress. Please try again.', 'error')
    }
  }

  const steps = roadmapSteps(roadmap, isDone)
  const next = nextStep(roadmap, isDone)
  const started = steps.done > 0
  const hours = studyHours(roadmap.stages, (id) => skillOf(id).hours)
  const months = Math.round(hours / 10 / (52 / 12))
  const nextName = next && (next.length === 1 ? skillOf(next[0]).title : `pick one of ${next.length}`)

  const topicRow = (id: string) => {
    const skill = skillOf(id)
    const done = isDone(id)
    const isNext = next?.length === 1 && next[0] === id
    const labs = skill.resources.filter((r) => r.kind === 'lab').length
    return (
      <li
        key={id}
        className={clsx(
          'flex items-stretch rounded-xl border bg-bg-secondary transition-colors',
          isNext ? 'border-accent' : 'border-border hover:border-border-light',
        )}
      >
        <button
          type="button"
          aria-pressed={done}
          aria-label={`${skill.title}: done`}
          title={done ? 'Mark as not done' : 'Mark as done'}
          onClick={() => setDone(id, !done)}
          className="group shrink-0 w-12 flex items-center justify-center"
        >
          <span className={clsx(
            'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors',
            done ? 'bg-success-fill border-success-fill text-black' : 'border-text-faint text-transparent group-hover:border-success-fill group-hover:text-success',
          )}>
            <Check className="w-4 h-4" strokeWidth={3} />
          </span>
        </button>
        {/* A real link, so search engines and "open in new tab" reach the topic's own page. */}
        <Link
          id={rowId(id)}
          href={`/topics/${id}`}
          prefetch={false}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            openTopic(id)
          }}
          className="group flex-1 min-w-0 flex items-center gap-3 py-3.5 pr-4 text-left"
        >
          <span className="flex-1 min-w-0">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={clsx('font-display text-base font-semibold leading-snug', done ? 'text-text-secondary' : 'text-text-primary')}>
                {skill.title}
              </span>
              {isNext && (
                <span className="rounded bg-orange px-2 py-0.5 font-body text-xs font-bold text-black">
                  {started ? 'Next' : 'Start here'}
                </span>
              )}
            </span>
            <span className="mt-0.5 block font-body text-sm leading-relaxed text-text-secondary">{skill.description}</span>
            <span className="mt-1 block font-body text-xs text-text-muted">{skill.difficulty} · about {skill.hours} hours{labs > 0 && ` · ${labs} lab ${labs === 1 ? 'exercise' : 'exercises'}`}</span>
          </span>
          <ChevronRight className="shrink-0 w-5 h-5 text-text-faint transition-colors group-hover:text-accent" />
        </Link>
      </li>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-24">
        {breadcrumbs}

        <header className="mt-3 rounded-2xl bg-hero p-5 sm:p-8">
          <div className="flex items-start gap-6">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-[1.75rem] font-bold leading-tight text-white sm:text-4xl">{roadmap.title} Roadmap</h1>
              <p className="mt-3 font-body text-base leading-relaxed text-white/80">{roadmap.description}</p>
              <p className="mt-3 font-body text-sm text-white/70">
                {roadmap.stages.length} stages · {steps.total} steps · about {hours} hours of study and practice
                {' '}({months} months at 10 hours a week)
                {projects.length > 0 && `. The ${projects.length} projects add about ${projects.reduce((sum, p) => sum + p.hours, 0)} hours.`}
              </p>
            </div>
            <RoadmapArt id={roadmap.id} className="hidden w-44 sm:block" />
          </div>
          <section aria-label="Your progress" className="mt-6 flex flex-col gap-5 border-t border-white/15 pt-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="font-body text-sm text-white/85">
                {started && `${steps.done} of ${steps.total} steps done`}
                {started && !userLoggedIn && '. '}
                {!userLoggedIn && 'Sign in free to open the topics and save your progress.'}
                {!started && userLoggedIn && 'Open a topic, learn it, then tick it off. Already know it? Just tick it.'}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-success-fill transition-all duration-500" style={{ width: `${(steps.done / steps.total) * 100}%` }} />
              </div>
            </div>
            {next && (
              <button
                type="button"
                onClick={() => (userLoggedIn ? goTo(next) : signInFor(next[0]))}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange px-5 py-3 font-body text-[15px] font-bold text-ink transition-colors hover:bg-orange-light focus-visible:outline-white"
              >
                {userLoggedIn ? `${started ? 'Continue' : 'Start'}: ${nextName}` : `Sign in to ${started ? 'continue' : 'start'}`} <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}
          </section>
        </header>

        {intro}

        <ol className="mt-10">
          {roadmap.stages.map((stage, i) => {
            const { done, total } = stageSteps(stage, isDone)
            const finished = done === total
            const current = !finished && !!next && has(stage, next[0])
            const isOpen = unfolded[i] ?? current
            return (
              <li key={stage.title} id={`stage-${i + 1}`} className="relative scroll-mt-24 pb-8 sm:pl-16">
                <span aria-hidden="true" className={clsx('hidden sm:block absolute left-[19px] top-0 bottom-0 w-0.5', finished ? 'bg-success-fill' : 'bg-border')} />
                <details
                  open={isOpen}
                  onToggle={(e) => {
                    const { open } = e.currentTarget
                    if (open !== isOpen) setUnfolded((stages) => ({ ...stages, [i]: open }))
                  }}
                  className="group/stage"
                >
                  <summary className="flex cursor-pointer list-none items-start gap-4 [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className={clsx(
                      'shrink-0 sm:absolute sm:left-0 sm:top-0 w-10 h-10 rounded-full border-2 flex items-center justify-center font-display text-base font-semibold',
                      finished ? 'border-success-fill bg-success-fill text-black' : current ? 'border-accent bg-orange text-black' : 'border-border-light bg-bg-primary text-text-primary',
                    )}>
                      {finished ? <Check className="w-5 h-5" strokeWidth={3} /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <h2 className="font-display text-xl font-semibold leading-10 text-text-primary"><span className="sr-only">Stage {i + 1}: </span>{stage.title}</h2>
                      <span className="block font-body text-[15px] leading-relaxed text-text-body">{stage.goal}</span>
                      <span className="mt-1 block font-body text-[13px] text-text-muted">
                        {done} of {total} done · about {studyHours([stage], (id) => skillOf(id).hours)} hours
                      </span>
                    </span>
                    <ChevronDown aria-hidden="true" className="mt-2.5 h-5 w-5 shrink-0 text-text-faint transition-transform group-open/stage:rotate-180" />
                  </summary>

                  {stage.topics.length > 0 && <ul className="mt-5 space-y-3">{stage.topics.map(topicRow)}</ul>}

                  {stage.projects && (
                    <div className="mt-5">
                      <h3 className="mb-3 font-body text-[15px] font-semibold text-text-primary">Now build {stage.projects.length > 1 ? 'these' : 'this'}</h3>
                      <ul className="space-y-3">
                        {projects.filter(({ id }) => stage.projects?.includes(id)).map((project) => <li key={project.id}><ProjectCard {...project} /></li>)}
                      </ul>
                    </div>
                  )}

                  {stage.skill && (
                    <p className="mt-4 font-body text-sm leading-relaxed text-text-secondary">
                      Only want this skill? <Link href={`/roadmaps/${stage.skill}`} className="text-accent underline">Follow its own roadmap</Link>. A topic you finish in one is ticked in both.
                    </p>
                  )}

                  {stage.pickOne && (
                    <div className={clsx('mt-5 rounded-xl border border-dashed p-3 sm:p-4', next === stage.pickOne ? 'border-accent' : 'border-border-light')}>
                      <p className="mb-3 font-body text-sm text-text-body">
                        <strong className="text-text-primary">Pick one.</strong> You don&apos;t need them all to move on.
                      </p>
                      <ul className="space-y-3">{stage.pickOne.map(topicRow)}</ul>
                    </div>
                  )}
                </details>
              </li>
            )
          })}
          <li className="flex items-start gap-4 sm:gap-6">
            <span aria-hidden="true" className={clsx('shrink-0 w-10 h-10 rounded-full flex items-center justify-center', next ? 'bg-border text-text-primary' : 'bg-success-fill text-black')}>
              <Flag className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-semibold leading-10 text-text-primary">{next ? 'Finish line: get ready to apply' : 'You finished this roadmap!'}</h2>
              <p className="font-body text-[15px] leading-relaxed text-text-body">Do these in order. Everything is free.</p>
              <ol className="mt-4 divide-y divide-border rounded-xl border border-border bg-bg-secondary">
                {getReady.map(({ title, text, href }) => (
                  <li key={title}>
                    <Link href={href} prefetch={false} className="group flex items-center gap-4 px-4 py-3.5 sm:px-5">
                      <span className="min-w-0 flex-1 font-body text-[15px] leading-relaxed">
                        <span className="block font-semibold text-text-primary">{title}</span>
                        <span className="block text-text-secondary">{text}</span>
                      </span>
                      <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </li>
        </ol>
      </div>

      {openId && (
        <Modal drawer label={skillOf(openId).title} onClose={() => closeAt(openId)} className="sm:max-w-[550px]">
          <SkillPanel
            skill={skillOf(openId)}
            isDone={isDone(openId)}
            onDoneChange={(done) => setDone(openId, done)}
            onClose={() => closeAt(openId)}
            onOpenTopic={openTopic}
            learnFirst={roadmap.connections.filter((c) => c.target === openId).map(({ source }) => ({
              id: source, title: skillOf(source).title, done: isDone(source),
            }))}
            next={next && nextName ? { name: nextName, open: () => goTo(next) } : null}
          />
        </Modal>
      )}
    </div>
  )
}
