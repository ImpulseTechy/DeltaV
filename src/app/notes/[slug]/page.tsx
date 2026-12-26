import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Download } from 'lucide-react'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { NOTES_DATE, NOTES_IDS, getNotes } from '@/lib/notes/notes'
import { pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return NOTES_IDS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const notes = getNotes(slug)
  if (!notes) return { title: 'Page Not Found | Delta V' }
  return pageMetadata({
    title: `${notes.title} Short Notes (Free PDF)`,
    description: `Short ${notes.title} notes with formulas and key facts from ${notes.parts.flatMap((p) => p.topics).length} topics. Read online or save the free PDF, no sign-in needed.`,
    path: `/notes/${slug}`,
    imageTitle: `${notes.title}: Short Notes`,
  })
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params
  const notes = getNotes(slug)
  if (!notes) notFound()

  return (
    <article className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Short notes', path: '/notes' }, { name: notes.title, path: `/notes/${slug}` }]} />
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl">{notes.title}: short notes</h1>
      <p className="mt-4 font-body text-lg leading-relaxed text-text-body">
        For revision, not for learning. New to a topic? Follow the <Link href={`/roadmaps/${slug}`} className="text-accent underline">roadmap</Link> first.
      </p>
      <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={`/notes/${slug}/pdf`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl bg-orange px-5 py-3 font-body text-base font-semibold text-on-orange transition-colors hover:bg-orange-light">
          <Download aria-hidden="true" className="h-5 w-5" /> Get the PDF
        </a>
        <span className="font-body text-sm text-text-secondary">Free. Checked {NOTES_DATE}.</span>
      </p>
      {notes.parts.map(({ title, topics }, i) => (
        <section key={title} className="mt-12">
          <h2 className="font-display text-2xl font-semibold text-text-primary">{i + 1}. {title}</h2>
          {topics.map((topic) => (
            <div key={topic.id} className="mt-6">
              <h3 className="mb-2 font-body text-base font-semibold text-text-primary">
                <Link href={`/topics/${topic.id}`} prefetch={false} className="hover:text-accent hover:underline">{topic.title}</Link>
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 font-body text-[15px] leading-relaxed text-text-body marker:text-accent">
                {topic.points.map((point) => <li key={point} className="break-words pl-1">{point}</li>)}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </article>
  )
}
