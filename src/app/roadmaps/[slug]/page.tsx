import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import RoadmapDiagram from '@/components/roadmaps/RoadmapDiagram'
import { ROADMAPS, getRoadmap, roadmapSkills } from '@/lib/roadmaps/data'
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
    title: `${data.title} — Engineering Career Roadmap`,
    description: shorten(data.description || `Free step-by-step ${data.title.toLowerCase()} roadmap for Indian engineering students.`),
    path: `/roadmaps/${slug}`,
    type: 'roadmap',
    imageTitle: data.title,
  })
}

export default async function RoadmapSlugPage({ params }: Props) {
  const { slug } = await params
  const data = getRoadmap(slug)
  if (!data) notFound()

  // Fetch User & Progress with error handling for network outages
  const supabase = await createClient()
  
  let user = null
  try {
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch (err) {
    console.warn('[RoadmapSlugPage] Could not fetch user:', err)
  }

  let savedProgress: Progress = {}

  if (user) {
    try {
      const { data: progressData } = await supabase
        .from('roadmap_progress')
        .select('node_id, status')
        .eq('user_id', user.id)
        .eq('roadmap_slug', slug)

      savedProgress = fromDbRows(progressData ?? [])
    } catch (err) {
      console.warn('[RoadmapSlugPage] Could not fetch user progress:', err)
    }
  }

  return (
    <RoadmapDiagram
      key={slug}
      roadmapData={data}
      skills={roadmapSkills(data)}
      savedProgress={savedProgress}
      userLoggedIn={!!user}
    />
  )
}
