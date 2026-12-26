import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { INTERVIEW_PAGES, interviewPage } from '@/lib/roadmaps/topicPages'
import { pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return Object.keys(INTERVIEW_PAGES).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = interviewPage(slug)
  if (!page) return { title: 'Page Not Found | Delta V' }
  return pageMetadata({
    title: `${page.count} ${page.name} Interview Questions`,
    description: `${page.count} ${page.name} interview questions with short, clear answers for freshers, sorted by topic from basics to advanced. Free for ECE and EEE students.`,
    path: `/interview-questions/${slug}`,
    type: 'interview',
    imageTitle: `${page.name} Interview Questions`,
  })
}

export default async function InterviewQuestionsPage({ params }: Props) {
  const { slug } = await params
  const page = interviewPage(slug)
  if (!page) notFound()
  const { name, roadmap, stages, count } = page

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-24">
      <Breadcrumbs items={[
        { name: 'Home', path: '/' },
        { name: 'Interview questions', path: '/interview-questions' },
        { name, path: `/interview-questions/${slug}` },
      ]} />
      <h1 className="mt-6 font-display text-4xl md:text-5xl font-semibold leading-tight text-text-primary">
        {count} {name} Interview Questions with Answers
      </h1>
      <p className="mt-4 font-body text-lg leading-relaxed text-text-body">
        Short answers you can say in an interview, sorted from basics to advanced. Try to answer each one yourself before you read it.
        To learn the topics behind them, follow the <Link href={`/roadmaps/${roadmap.id}`} className="text-accent underline">{roadmap.title} roadmap</Link>.
      </p>

      <nav aria-label="On this page" className="mt-8 rounded-xl border border-border bg-bg-secondary p-5">
        <ol className="grid gap-1 sm:grid-cols-2 font-body text-[15px]">
          {stages.map(({ title }, i) => (
            <li key={title}><a href={`#part-${i + 1}`} className="block py-1 text-text-body hover:text-accent transition-colors">{i + 1}. {title}</a></li>
          ))}
        </ol>
      </nav>

      {stages.map(({ title, topics }, i) => (
        <section key={title} id={`part-${i + 1}`} className="mt-14 scroll-mt-24">
          <h2 className="font-display text-3xl font-semibold text-text-primary">{title}</h2>
          {topics.map((topic) => (
            <div key={topic.id} className="mt-8">
              <p className="font-body text-sm text-text-secondary">
                <Link href={`/topics/${topic.id}`} prefetch={false} className="underline hover:text-text-primary">{topic.title}</Link>
              </p>
              {topic.questions.map(({ question, answer }) => (
                <div key={question} className="mt-4">
                  <h3 className="font-body text-base font-semibold text-text-primary">{question}</h3>
                  <p className="mt-1.5 font-body text-[15px] leading-relaxed text-text-body">{answer}</p>
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </article>
  )
}
