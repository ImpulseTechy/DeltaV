import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import RoadmapPath from '@/components/roadmaps/RoadmapPath'
import { LINKS, type LinkId } from '@/data/skills/links'
import KnowTheJob from '@/components/roadmaps/KnowTheJob'
import LabNote from '@/components/roadmaps/LabNote'
import { JOBS } from '@/data/jobs'
import { projectSummary } from '@/data/projects'
import { getSkill } from '@/data/skills/registry'
import { ROADMAPS, getRoadmap, jobsUsing, labExerciseCount, roadmapSkills } from '@/lib/roadmaps/data'
import { SHEET_IDS } from '@/lib/roadmaps/sheets'
import { INTERVIEW_PAGES } from '@/lib/roadmaps/topicPages'
import { NOTES_IDS } from '@/lib/notes/notes'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { pageMetadata, shorten } from '@/lib/site'
import { fromDbRows, type Progress } from '@/lib/roadmaps/progress'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return Object.keys(ROADMAPS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = getRoadmap(slug)
  if (!data) return {}

  return pageMetadata({
    title: `${data.title} Roadmap, Step by Step`,
    description: shorten(data.description || `Free step-by-step ${data.title.toLowerCase()} roadmap for Indian engineering students.`),
    path: `/roadmaps/${slug}`,
    type: 'roadmap',
    imageTitle: `${data.title} Roadmap`,
  })
}

export default async function RoadmapSlugPage({ params }: Props) {
  const { slug } = await params
  const data = getRoadmap(slug)
  if (!data) notFound()

  // Fetch User & Progress with error handling for network outages
  const supabase = await createClient()
  
  let userId: string | undefined
  try {
    const { data } = await supabase.auth.getClaims()
    userId = data?.claims.sub
  } catch (err) {
    console.warn('[RoadmapSlugPage] Could not fetch user:', err)
  }

  let savedProgress: Progress = {}

  if (userId) {
    try {
      const { data: progressData } = await supabase
        .from('roadmap_progress')
        .select('node_id, status')
        .eq('user_id', userId)
        .in('node_id', data.skills)

      savedProgress = fromDbRows(progressData ?? [])
    } catch (err) {
      console.warn('[RoadmapSlugPage] Could not fetch user progress:', err)
    }
  }

  const interview = Object.keys(INTERVIEW_PAGES).find((key) => INTERVIEW_PAGES[key].roadmap === slug)

  const jobs = data.kind === 'skill' ? jobsUsing(slug) : []
  const links = (items: { href: string; title: string }[]) => items.map(({ href, title }, i) => (
    <React.Fragment key={href}>{i > 0 && ', '}<Link href={href} className="text-accent underline">{title}</Link></React.Fragment>
  ))
  const intro = (
    <>
      {JOBS[slug] && <KnowTheJob job={JOBS[slug]} />}
      {(data.learnFirst || data.learnWith || jobs.length > 0) && (
        <div className="mt-8 space-y-2 font-body text-[15px] leading-relaxed text-text-body">
          {data.learnFirst && <p><strong className="text-text-primary">Know these first:</strong> {links(data.learnFirst.map((id) => ({ href: `/topics/${id}`, title: getSkill(id)!.title })))}.</p>}
          {data.learnWith?.map(({ label, link, note }) => {
            const { title, url } = LINKS[link as LinkId]
            return <p key={link}><strong className="text-text-primary">{label}:</strong> <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent underline">{title}</a>. {note}</p>
          })}
          {jobs.length > 0 && <p><strong className="text-text-primary">Jobs that need this skill:</strong> {links(jobs.map((r) => ({ href: `/roadmaps/${r.id}`, title: r.title })))}.</p>}
        </div>
      )}
    </>
  )

  const newer = getRoadmap(data.replacedBy)

  // Two stray exercises are not worth a banner.
  const labs = labExerciseCount(data)

  return (
    <RoadmapPath
      key={slug}
      roadmap={data}
      skills={roadmapSkills(data)}
      projects={data.stages.flatMap((s) => s.projects ?? []).map(projectSummary)}
      savedProgress={savedProgress}
      userLoggedIn={!!userId}
      breadcrumbs={<Breadcrumbs items={[
        { name: 'Home', path: '/' }, { name: 'Roadmaps', path: '/roadmaps' }, { name: data.title, path: `/roadmaps/${slug}` },
      ]} />}
      intro={<>{newer && (
        <p className="mt-5 font-body text-[15px] leading-relaxed text-text-body">
          There is a newer path for this job: <Link href={`/roadmaps/${newer.id}`} className="text-accent underline">{newer.title}</Link>. A topic you finish in one is ticked in both.
        </p>
      )}{intro}{labs >= 10 && <LabNote exercises={labs} />}</>}
      getReady={[
        { title: 'Put your best project online', text: 'A README template and a short GitHub guide', href: '/templates' },
        { title: 'Write your resume', text: 'A one-page template with projects first', href: '/templates' },
        ...(NOTES_IDS.includes(slug) ? [{ title: 'Revise with the short notes', text: 'Facts and formulas on a few pages, as a PDF', href: `/notes/${slug}` }] : []),
        { title: 'Practise the interview questions', text: 'Say each answer aloud before you read ours', href: interview ? `/interview-questions/${interview}` : '/interview-questions' },
        ...(SHEET_IDS.includes(slug) ? [{ title: 'The night before', text: 'Two pages: facts, drawings, a program and a fault', href: `/night-before/${slug}` }] : []),
      ]}
    />
  )
}
