import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CheckCircle, ChevronRight, Clock, PenTool } from 'lucide-react'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLd from '@/components/seo/JsonLd'
import { BulletList, DifficultyBadge, ResourceCard } from '@/components/roadmaps/TopicParts'
import { TOPIC_IDS, getSkill } from '@/data/skills/registry'
import { topicContext } from '@/lib/roadmaps/topicPages'
import { ORGANIZATION, SITE_URL, pageMetadata, shorten } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return TOPIC_IDS.map((id) => ({ id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const topic = getSkill(id)
  if (!topic) return { title: 'Topic Not Found | Delta V' }
  return pageMetadata({
    title: `${topic.title}: Notes & Interview Questions`,
    description: shorten(`${topic.description} Key points, practice, a project and interview questions with answers.`),
    path: `/topics/${id}`,
    type: 'topic',
    imageTitle: topic.title,
  })
}

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display text-2xl font-semibold text-text-primary mb-4">{children}</h2>
)

const TopicLinks = ({ title, topics }: { title: string; topics: { id: string; title: string }[] }) => topics.length > 0 && (
  <div>
    <h2 className="font-body text-sm font-semibold text-text-secondary mb-3">{title}</h2>
    <ul className="flex flex-wrap gap-2">
      {topics.map(({ id, title }) => (
        <li key={id}>
          <Link href={`/topics/${id}`} className="block px-4 py-2 rounded-lg bg-bg-secondary border border-border hover:border-accent font-body text-sm text-text-primary transition-colors">{title}</Link>
        </li>
      ))}
    </ul>
  </div>
)

export default async function TopicPage({ params }: Props) {
  const { id } = await params
  const topic = getSkill(id)
  if (!topic) notFound()
  const { roadmaps, before, after } = topicContext(id)
  const labs = topic.resources.filter((r) => r.kind === 'lab')
  const others = topic.resources.filter((r) => r.kind !== 'lab')

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-24">
      <JsonLd data={{
        '@type': 'LearningResource',
        name: topic.title,
        description: topic.description,
        url: `${SITE_URL}/topics/${id}`,
        inLanguage: 'en',
        isAccessibleForFree: true,
        educationalLevel: topic.difficulty,
        teaches: topic.learningOutcomes,
        provider: ORGANIZATION,
      }} />
      <Breadcrumbs items={[
        { name: 'Home', path: '/' }, { name: 'Topics', path: '/topics' }, { name: topic.title, path: `/topics/${id}` },
      ]} />

      <header className="mt-6">
        <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight text-text-primary">{topic.title}</h1>
        <p className="mt-4 font-body text-lg leading-relaxed text-text-body">{topic.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <DifficultyBadge difficulty={topic.difficulty} />
          <span className="flex items-center gap-1.5 font-body text-sm text-text-secondary"><Clock className="w-4 h-4" /> about {topic.hours} hours</span>
        </div>
      </header>

      <div className="mt-10 space-y-12">
        <TopicLinks title="Learn first" topics={before} />

        <section>
          <Heading>Why learn {topic.title}?</Heading>
          <p className="font-body text-[15px] leading-relaxed text-text-body">{topic.whyLearnThis}</p>
        </section>
        <section>
          <Heading>After this you can</Heading>
          <BulletList items={topic.learningOutcomes} icon={CheckCircle} />
        </section>
        <section>
          <Heading>Key points</Heading>
          <BulletList items={topic.keyPoints} icon={ChevronRight} />
        </section>

        {labs.length > 0 && (
          <section>
            <Heading>Practise on DeltaV Lab</Heading>
            <p className="font-body text-sm leading-relaxed text-text-secondary mb-4">
              Wire and test real circuits in your browser. It prepares you for real equipment but does not replace supervised practice.
            </p>
            <div className="flex flex-col gap-3">{labs.map((r) => <ResourceCard key={r.url} {...r} />)}</div>
          </section>
        )}

        <section>
          <Heading>Practice</Heading>
          <BulletList items={topic.exercises} icon={PenTool} />
          <div className="mt-6 rounded-xl border border-border bg-bg-secondary p-5">
            <h3 className="font-display text-lg font-semibold text-text-primary mb-1">Project: {topic.project.title}</h3>
            <p className="font-body text-[15px] leading-relaxed text-text-body">{topic.project.description}</p>
          </div>
        </section>

        <section>
          <Heading>{topic.title} interview questions</Heading>
          <div className="space-y-6">
            {topic.questions.map(({ question, answer }) => (
              <div key={question}>
                <h3 className="font-body text-base font-semibold text-text-primary">{question}</h3>
                <p className="mt-1.5 font-body text-[15px] leading-relaxed text-text-body">{answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Heading>Learn from</Heading>
          <div className="flex flex-col gap-3">{others.map((r) => <ResourceCard key={r.url} {...r} />)}</div>
        </section>

        <TopicLinks title="Learn next" topics={after} />

        <section className="rounded-xl border border-border bg-bg-secondary p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-text-primary mb-1">See where {topic.title} fits</h2>
          <p className="font-body text-sm text-text-secondary mb-4">Open it in a roadmap to tick it off and see what comes next.</p>
          <ul className="space-y-2">
            {roadmaps.map(({ slug, title }) => (
              <li key={slug}>
                <Link href={`/roadmaps/${slug}`} className="inline-flex items-center gap-2 py-1 font-body text-[15px] font-semibold text-accent hover:text-accent-light">
                  {title} roadmap <ArrowRight className="w-4 h-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  )
}
