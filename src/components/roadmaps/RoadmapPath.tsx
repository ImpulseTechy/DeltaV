'use client'

import React, { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { ArrowRight, Check, ChevronRight, Flag } from 'lucide-react'
import { clsx } from 'clsx'

import SkillPanel from './SkillPanel'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import type { CareerPath, Skill } from '@/types/skills'
import { nextStep, roadmapSteps, stageSteps, studyHours } from '@/lib/roadmaps/steps'
import {
  importGuestProgress, readGuestProgress, toDbStatus, writeGuestProgress,
  type Progress, type SavedStatus,
} from '@/lib/roadmaps/progress'

interface RoadmapPathProps {
  roadmap: CareerPath
  /** The content of this roadmap's topics. */
  skills: Skill[]
  /** The signed-in student's progress from their account. */
  savedProgress: Progress
  userLoggedIn: boolean
  breadcrumbs: React.ReactNode
  interviewHref: string
}

const rowId = (topicId: string) => `topic-${topicId}`

/** A roadmap as one path from top to bottom: numbered stages, each with its topics in order. */
export default function RoadmapPath({ roadmap, skills, savedProgress, userLoggedIn, breadcrumbs, interviewHref }: RoadmapPathProps) {
  const { toast } = useToast()
  const [progress, setProgress] = useState<Progress>(savedProgress)
  const [openId, setOpenId] = useState<string | null>(null)

  const skillOf = (id: string) => skills.find((s) => s.id === id)!
  const isDone = (id: string) => progress[id] === 'completed'

  // Progress made in this browser before signing in. Finished topics win over the saved copy.
  useEffect(() => {
    const guest = readGuestProgress(roadmap.id)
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
    if (userLoggedIn) importGuestProgress().catch((e) => console.error('Could not sync roadmap progress:', e))
  }, [roadmap.id, userLoggedIn])

  // A shared link such as ?skill=mqtt opens that topic.
  useEffect(() => {
    const linked = new URLSearchParams(window.location.search).get('skill')
    if (!linked || !roadmap.skills.includes(linked)) return
    document.getElementById(rowId(linked))?.scrollIntoView({ block: 'center' })
    // The panel is drawn into document.body, which does not exist during SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpenId(linked)
  }, [roadmap.skills])

  const openTopic = (id: string) => {
    setOpenId(id)
    window.history.replaceState(null, '', `?skill=${id}`)
  }

  /** Closes the panel and returns to a topic in the list, which may not be the one it was opened from. */
  const closeAt = (id: string) => {
    flushSync(() => setOpenId(null))
    window.history.replaceState(null, '', window.location.pathname)
    const row = document.getElementById(rowId(id))
    row?.focus({ preventScroll: true })
    row?.scrollIntoView({ block: 'center' })
  }

  /** Opens the topic, or shows the options when the student has to pick one. */
  const goTo = (ids: string[]) => (ids.length === 1 ? openTopic(ids[0]) : closeAt(ids[0]))

  const setDone = async (id: string, done: boolean) => {
    const status: SavedStatus = done ? 'completed' : 'in_progress'
    const previous = progress[id]
    setProgress((current) => ({ ...current, [id]: status }))

    if (!userLoggedIn) {
      writeGuestProgress(roadmap.id, { ...readGuestProgress(roadmap.id), [id]: status })
      return
    }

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
    return (
      <li
        key={id}
        className={clsx(
          'flex items-stretch rounded-lg border bg-[#1A1A1A] transition-colors',
          isNext ? 'border-orange' : 'border-[#3F3F46] hover:border-[#71717A]',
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
            done ? 'bg-[#4ADE80] border-[#4ADE80] text-black' : 'border-[#71717A] text-transparent group-hover:border-[#4ADE80] group-hover:text-[#4ADE80]',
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
              <span className={clsx('font-display text-lg font-semibold leading-snug', done ? 'text-[#A1A1AA]' : 'text-white')}>
                {skill.title}
              </span>
              {isNext && (
                <span className="rounded bg-orange px-2 py-0.5 font-body text-xs font-bold text-black">
                  {started ? 'Next' : 'Start here'}
                </span>
              )}
            </span>
            <span className="mt-0.5 block font-body text-sm leading-relaxed text-[#A1A1AA]">{skill.description}</span>
            <span className="mt-1 block font-body text-xs text-text-muted">{skill.difficulty} · about {skill.hours} hours</span>
          </span>
          <ChevronRight className="shrink-0 w-5 h-5 text-[#71717A] transition-colors group-hover:text-orange" />
        </Link>
      </li>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24">
        {breadcrumbs}

        <header className="mt-4 max-w-3xl">
          <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight text-white">{roadmap.title} Roadmap</h1>
          <p className="mt-4 font-body text-lg leading-relaxed text-[#D4D4D8]">{roadmap.description}</p>
          <p className="mt-3 font-body text-sm text-[#A1A1AA]">
            {roadmap.stages.length} stages · {steps.total} steps · about {hours} hours of study and practice
            {' '}({months} months at 10 hours a week)
          </p>
        </header>

        <section aria-label="Your progress" className="mt-8 rounded-xl border border-[#3F3F46] bg-[#1A1A1A] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex-1 min-w-0">
            <p className="font-body text-sm text-[#D4D4D8]">
              {started ? `${steps.done} of ${steps.total} steps done` : 'Go from top to bottom. Open a topic, learn it, then tick it off. Already know it? Just tick it.'}
            </p>
            <div className="mt-3 h-2 rounded-full bg-[#3F3F46] overflow-hidden">
              <div className="h-full rounded-full bg-[#4ADE80] transition-all duration-500" style={{ width: `${(steps.done / steps.total) * 100}%` }} />
            </div>
          </div>
          {next && (
            <button
              type="button"
              onClick={() => goTo(next)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-orange hover:bg-orange-light px-5 py-3 font-body text-[15px] font-bold text-black transition-colors"
            >
              {started ? 'Continue' : 'Start'}: {nextName} <ArrowRight className="shrink-0 w-4 h-4" />
            </button>
          )}
        </section>

        <div className="mt-12 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
          <nav aria-label="Stages" className="hidden lg:block">
            <ol className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto space-y-1">
              {roadmap.stages.map((stage, i) => {
                const { done, total } = stageSteps(stage, isDone)
                return (
                  <li key={stage.title}>
                    <a href={`#stage-${i + 1}`} className="flex items-start gap-3 rounded-md px-3 py-2 font-body text-sm text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-white transition-colors">
                      <span className="w-5 shrink-0 text-right">{done === total ? <Check aria-label="Done" className="inline w-4 h-4 text-[#4ADE80]" /> : i + 1}</span>
                      {stage.title}
                    </a>
                  </li>
                )
              })}
            </ol>
          </nav>

          <ol>
            {roadmap.stages.map((stage, i) => {
              const { done, total } = stageSteps(stage, isDone)
              const finished = done === total
              const current = !finished && !!next && [...stage.topics, ...(stage.pickOne ?? [])].includes(next[0])
              return (
                <li key={stage.title} id={`stage-${i + 1}`} className="relative scroll-mt-24 pb-12 sm:pl-16">
                  <span aria-hidden="true" className={clsx('hidden sm:block absolute left-[19px] top-0 bottom-0 w-0.5', finished ? 'bg-[#4ADE80]' : 'bg-[#3F3F46]')} />
                  <div className="flex items-start gap-4 sm:block">
                    <span aria-hidden="true" className={clsx(
                      'shrink-0 sm:absolute sm:left-0 sm:top-0 w-10 h-10 rounded-full border-2 flex items-center justify-center font-display text-lg font-semibold',
                      finished ? 'border-[#4ADE80] bg-[#4ADE80] text-black' : current ? 'border-orange bg-orange text-black' : 'border-[#52525B] bg-bg-primary text-white',
                    )}>
                      {finished ? <Check className="w-5 h-5" strokeWidth={3} /> : i + 1}
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-2xl font-semibold leading-10 text-white"><span className="sr-only">Stage {i + 1}: </span>{stage.title}</h2>
                      <p className="font-body text-[15px] leading-relaxed text-[#D4D4D8]">{stage.goal}</p>
                      <p className="mt-1 font-body text-[13px] text-text-muted">
                        {done} of {total} done · about {studyHours([stage], (id) => skillOf(id).hours)} hours
                      </p>
                    </div>
                  </div>

                  {stage.topics.length > 0 && <ul className="mt-5 space-y-3">{stage.topics.map(topicRow)}</ul>}

                  {stage.pickOne && (
                    <div className={clsx('mt-5 rounded-xl border border-dashed p-3 sm:p-4', next === stage.pickOne ? 'border-orange' : 'border-[#52525B]')}>
                      <p className="mb-3 font-body text-sm text-[#D4D4D8]">
                        <strong className="text-white">Pick one.</strong> You don&apos;t need them all to move on.
                      </p>
                      <ul className="space-y-3">{stage.pickOne.map(topicRow)}</ul>
                    </div>
                  )}
                </li>
              )
            })}
            <li className="flex items-start gap-4 sm:gap-6">
              <span aria-hidden="true" className={clsx('shrink-0 w-10 h-10 rounded-full flex items-center justify-center', next ? 'bg-[#3F3F46] text-white' : 'bg-[#4ADE80] text-black')}>
                <Flag className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold leading-10 text-white">{next ? 'Finish line' : 'You finished this roadmap!'}</h2>
                <p className="font-body text-[15px] leading-relaxed text-[#D4D4D8]">
                  Choose your best project from the topics above, put it on GitHub and on your resume, and practise the{' '}
                  <Link href={interviewHref} className="text-orange underline">interview questions</Link>.
                </p>
              </div>
            </li>
          </ol>
        </div>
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
            signInHref={userLoggedIn ? undefined : `/auth?next=${encodeURIComponent(`/roadmaps/${roadmap.id}`)}`}
          />
        </Modal>
      )}
    </div>
  )
}
