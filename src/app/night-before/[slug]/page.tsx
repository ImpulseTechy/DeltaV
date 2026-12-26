import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Diagram from '@/components/art/Diagram'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import PrintButton from '@/components/ui/PrintButton'
import SignInBox from '@/components/ui/SignInBox'
import { PROJECTS } from '@/data/projects'
import { isSignedIn } from '@/lib/auth/signedIn'
import { getSheet } from '@/lib/roadmaps/sheets'
import { SITE_URL, pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const sheet = getSheet(slug)
  if (!sheet) return { title: 'Page Not Found | Delta V' }
  return pageMetadata({
    title: `${sheet.title} Interview: Night-Before Sheet`,
    description: `${sheet.title} interview tomorrow? Two pages: 10 facts, 3 drawings, 1 program or calculation, 10 questions and 1 fault to solve.`,
    path: `/night-before/${slug}`,
    type: 'interview',
    imageTitle: `${sheet.title}: the Night Before`,
  })
}

const Part = ({ title, note, children, className = '' }: { title: string; note?: string; children: React.ReactNode; className?: string }) => (
  <section className={`mt-10 print:mt-3 ${className}`}>
    <h2 className="font-display text-xl font-semibold text-text-primary print:text-[16px]">{title}</h2>
    {note && <p className="mt-1 font-body text-[15px] text-text-secondary print:hidden">{note}</p>}
    <div className="mt-4 print:mt-1">{children}</div>
  </section>
)

export default async function NightBeforeSheet({ params }: Props) {
  const { slug } = await params
  const sheet = getSheet(slug)
  if (!sheet) notFound()
  const { title, facts, draw, write, questions, fault, talk, interviewHref } = sheet

  return (
    <article className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6 print:max-w-none print:p-0">
      <div className="print:hidden">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Night before', path: '/night-before' }, { name: title, path: `/night-before/${slug}` }]} />
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl print:mt-0 print:text-lg">The night before: {title}</h1>

      {!(await isSignedIn()) ? (
        <SignInBox next={`/night-before/${slug}`} title="Two pages to read before you sleep">
          <ul className="list-disc space-y-1 pl-5 marker:text-accent">
            <li>10 facts and formulas</li>
            <li>3 drawings: {draw.map(([name]) => name).join(', ')}</li>
            <li>1 program or calculation: {write.title}</li>
            <li>10 likely questions with short answers</li>
            <li>1 fault to solve: “{fault.problem}”</li>
            <li>What to say about your project in 60 seconds</li>
          </ul>
        </SignInBox>
      ) : (
        <>
          <p className="mt-4 font-body text-lg leading-relaxed text-text-body print:hidden">Read it once, draw and write the parts on paper, then sleep well.</p>
          <p className="mt-6"><PrintButton /></p>

          <Part title="10 facts">
            <ol className="list-decimal space-y-2 pl-6 font-body text-[15px] leading-relaxed text-text-body marker:text-text-secondary print:columns-2 print:space-y-0.5 print:text-[12px] print:leading-snug">
              {facts.map((fact) => <li key={fact} className="pl-1 print:break-inside-avoid">{fact}</li>)}
            </ol>
          </Part>

          <Part title="3 drawings" note="Look at each one, then draw it from memory and explain it aloud.">
            <div className="grid gap-4 print:grid-cols-3 print:gap-2">
              {draw.map(([name, id, say]) => (
                <figure key={id} className="rounded-xl border border-border bg-bg-secondary p-4 print:p-2">
                  <figcaption className="font-body text-[15px] font-semibold text-text-primary print:text-[12px]">{name}</figcaption>
                  <div className="mx-auto my-3 max-w-md print:my-1"><Diagram id={id} title={name} /></div>
                  <p className="font-body text-[15px] leading-relaxed text-text-body print:text-[11px] print:leading-snug">{say}</p>
                </figure>
              ))}
            </div>
          </Part>

          <Part title={`Write this: ${write.title}`} className="print:break-inside-avoid">
            <p className="font-body text-[15px] leading-relaxed text-text-body print:text-[12px]">{write.task}</p>
            <details className="group mt-3" open>
              <summary className="cursor-pointer font-body text-[15px] text-accent print:hidden">Our answer</summary>
              <pre tabIndex={0} aria-label={write.title} className="mt-2 overflow-x-auto rounded-lg border border-border bg-bg-secondary p-4 font-mono text-[13px] leading-relaxed text-text-primary print:overflow-visible print:p-2 print:text-[10px] print:leading-tight">{write.source}</pre>
            </details>
          </Part>

          <Part title="10 likely questions" note="Say your own answer aloud first.">
            <dl className="space-y-5 font-body text-[15px] leading-relaxed print:columns-2 print:space-y-1 print:text-[12px] print:leading-snug">
              {questions.map(({ question, answer }) => (
                <div key={question} className="print:break-inside-avoid">
                  <dt className="font-semibold text-text-primary">{question}</dt>
                  <dd className="mt-1 text-text-body print:mt-0">{answer}</dd>
                </div>
              ))}
            </dl>
            {interviewHref && <p className="mt-5 font-body text-[15px] text-text-body print:hidden">Have more time? <Link href={interviewHref} className="text-accent underline">See all questions for this job</Link>.</p>}
          </Part>

          <Part title={`1 fault: ${fault.problem}`} note="Interviewers want to see your order of thinking, not a lucky guess." className="print:break-inside-avoid">
            <ol className="list-decimal space-y-2 pl-6 font-body text-[15px] leading-relaxed text-text-body marker:text-text-secondary print:space-y-0 print:text-[12px] print:leading-snug">
              {fault.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
            </ol>
          </Part>

          <Part title="Your project in 60 seconds" note="This is an example. Use your own project and only numbers that you measured." className="print:break-inside-avoid">
            <ul className="space-y-2 font-body text-[15px] leading-relaxed text-text-body print:space-y-0 print:text-[12px] print:leading-snug">
              {talk.lines.map((line) => {
                const [name, ...rest] = line.split(': ')
                return <li key={line}><strong className="text-text-primary">{name}:</strong> {rest.join(': ')}</li>
              })}
            </ul>
            <p className="mt-4 font-body text-[15px] text-text-body print:hidden">Don’t have a project yet? This one is <Link href={`/projects/${talk.project}`} className="text-accent underline">{PROJECTS[talk.project].title}</Link>.</p>
          </Part>

          <Part title="Tomorrow" className="print:hidden">
            <ul className="list-disc space-y-1.5 pl-5 font-body text-[15px] leading-relaxed text-text-body marker:text-accent">
              <li>Take two copies of your resume, your ID, a pen and paper.</li>
              <li>Have your project on your phone: a photo, a 1-minute video and the GitHub page.</li>
              <li>If you don’t know something, say so, and then say how you would find out.</li>
            </ul>
          </Part>
          <p className="mt-4 hidden font-body text-[11px] text-text-secondary print:block">Free from Delta V: {SITE_URL.replace('https://', '')}/night-before/{slug}</p>
        </>
      )}
    </article>
  )
}
