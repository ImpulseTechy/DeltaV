import React from 'react'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'
import { createClient } from '@/lib/supabase/server'
import { getSkill } from '@/data/skills/registry'
import { roadmapsOf } from '@/lib/roadmaps/data'
import { BRANCHES, BRANCH_COOKIE, chosenBranch } from '@/lib/roadmaps/branch'
import { roadmapSteps, studyHours } from '@/lib/roadmaps/steps'
import { pageMetadata } from '@/lib/site'
import { YEAR_TIPS, picksFor } from '@/lib/roadmaps/picks'
import type { CareerPath } from '@/types/skills'
import BranchLink from '@/components/roadmaps/BranchLink'
import SuggestRoadmapForm from '@/components/roadmaps/SuggestRoadmapForm'
import LinkArrow from '@/components/ui/LinkArrow'

export const metadata = pageMetadata({
  title: 'Engineering Roadmaps for ECE and EEE Students',
  description: 'Free roadmaps by job and by skill for ECE and EEE students in India: automation, PLC, embedded systems, IoT, PCB design, VLSI and more.',
  path: '/roadmaps',
})

/** The student's branch, year and finished topics. Empty for guests, or when the database cannot be reached. */
async function getStudent() {
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    const userId = data?.claims.sub
    if (!userId) return null
    const [{ data: profile }, { data: rows }] = await Promise.all([
      supabase.from('profiles').select('branch, year').eq('id', userId).maybeSingle(),
      supabase.from('roadmap_progress').select('node_id').eq('user_id', userId).eq('status', 'done'),
    ])
    return { branch: profile?.branch as string | null, year: profile?.year as string | null, finished: new Set(rows?.map((r) => r.node_id)) }
  } catch (err) {
    console.warn('[RoadmapsPage] Could not fetch the student:', err)
    return null
  }
}

type Props = { searchParams: Promise<{ branch?: string | string[] }> }

export default async function RoadmapsPage({ searchParams }: Props) {
  const [{ branch: asked }, cookieStore, student] = await Promise.all([searchParams, cookies(), getStudent()])
  const branch = chosenBranch(asked, cookieStore.get(BRANCH_COOKIE)?.value, student?.branch)
  const branchName = BRANCHES.find((b) => b.id === branch)?.name

  const jobs = roadmapsOf('job')
  const fits = (r: CareerPath) => branch !== 'all' && r.bestFor.includes(branch)
  const sections = [
    ...(branchName
      ? [
          { title: `Best match for ${branchName}`, text: 'Closest to your college subjects. Pick one and start.', roadmaps: jobs.filter(fits) },
          { title: 'More jobs', text: 'Open to you too. Many adverts accept both ECE and EEE.', roadmaps: jobs.filter((r) => !fits(r)) },
        ]
      : [{ title: 'Roadmaps by job', text: 'Pick the job you want and follow its path from the basics.', roadmaps: jobs }]),
    { title: 'Roadmaps by skill', text: 'Want to learn one thing well? It also counts towards every job that needs it.', roadmaps: roadmapsOf('skill') },
  ]

  const row = (roadmap: CareerPath) => {
    const { done, total } = roadmapSteps(roadmap, (id) => student?.finished.has(id) ?? false)
    const hours = studyHours(roadmap.stages, (id) => getSkill(id)?.hours ?? 0)
    return (
      <li key={roadmap.id}>
        <Link href={`/roadmaps/${roadmap.id}`} className="group flex items-center gap-4 rounded-lg border border-border bg-bg-secondary px-5 py-4 transition-colors hover:border-accent/60">
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl font-semibold leading-snug text-text-primary">{roadmap.title}</span>
            <span className="mt-0.5 block font-body text-[15px] leading-relaxed text-text-secondary">{roadmap.summary}</span>
            <span className={clsx('mt-1 block font-body text-[13px]', done > 0 ? 'text-success' : 'text-text-muted')}>
              {done > 0 ? `${done} of ${total} steps done` : `${total} steps · about ${hours} hours`}
            </span>
          </span>
          <LinkArrow>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition-colors group-hover:text-accent" />
          </LinkArrow>
        </Link>
      </li>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-12 pb-24">
      <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight text-text-primary">Choose your roadmap</h1>
      <p className="mt-3 font-body text-lg leading-relaxed text-text-body">Free step-by-step paths for ECE and EEE students. What are you studying?</p>

      <nav aria-label="Your branch" className="mt-6 grid max-w-sm grid-cols-3 gap-1 rounded-lg border border-border p-1">
        {[...BRANCHES, { id: 'all' as const, name: 'All' }].map(({ id, name }) => (
          <BranchLink
            key={id}
            branch={id}
            current={branch === id}
            className={clsx(
              'rounded-md py-2.5 text-center font-body text-[15px] font-semibold transition-colors',
              branch === id ? 'bg-orange text-black' : 'text-text-body hover:bg-bg-secondary hover:text-text-primary',
            )}
          >
            {name}
          </BranchLink>
        ))}
      </nav>

      {student && (
        <aside aria-label="Picked for you" className="mt-8 rounded-xl border border-border bg-bg-secondary p-5 font-body text-[15px] leading-relaxed text-text-body">
          {student.branch || student.year ? (
            <>
              <p className="font-semibold text-text-primary">Picked for you: {[student.branch, student.year].filter(Boolean).join(', ')}</p>
              {student.year && YEAR_TIPS[student.year] && <p className="mt-1">{YEAR_TIPS[student.year]}</p>}
              {student.branch && (
                <p className="mt-1">
                  Good first skills: {picksFor(student.branch).skills.map(({ id, title }, i) => (
                    <React.Fragment key={id}>{i > 0 && ', '}<Link href={`/topics/${id}`} className="text-accent underline">{title}</Link></React.Fragment>
                  ))}.
                </p>
              )}
              <Link href="/onboarding?next=/roadmaps" className="mt-2 inline-block text-sm text-text-secondary underline hover:text-text-primary">Change</Link>
            </>
          ) : (
            <p>
              Not sure which one to choose? <Link href="/onboarding?next=/roadmaps" className="text-accent underline">Tell us your branch and year</Link>, and we suggest the best jobs and first skills for you.
            </p>
          )}
        </aside>
      )}

      {sections.map(({ title, text, roadmaps }) => (
        <section key={title} className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-text-primary">{title}</h2>
          <p className="mt-1 mb-5 font-body text-[15px] text-text-secondary">{text}</p>
          <ul className="space-y-3">{roadmaps.map(row)}</ul>
        </section>
      ))}

      <details className="group mt-12 rounded-lg border border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-body text-[15px] font-semibold text-text-primary [&::-webkit-details-marker]:hidden">
          Can&apos;t find your roadmap?
          <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-5 pb-5">
          <p className="mb-4 font-body text-[15px] leading-relaxed text-text-secondary">
            We plan to add Instrumentation, Electrical Design, Electrical Maintenance, Solar, Battery and Power Electronics. Tell us which one you need first.
          </p>
          <SuggestRoadmapForm />
        </div>
      </details>
    </div>
  )
}
