import { ChevronDown, ChevronRight } from 'lucide-react'
import { BulletList } from './TopicParts'
import { JOBS_CHECKED, type JobFacts } from '@/data/jobs'

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-3 font-display text-base font-semibold text-text-primary">{children}</h3>
)

/** The first step of a job roadmap: what the work is, before a student spends months on it. */
export default function KnowTheJob({ job }: { job: JobFacts }) {
  return (
    <details className="group mt-4 rounded-xl border border-border bg-bg-secondary">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span>
          <h2 className="font-display text-lg font-semibold text-text-primary">Know the job first</h2>
          <span className="mt-0.5 block font-body text-sm text-text-secondary">Daily work, skills, pay and who can apply</span>
        </span>
        <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <p className="font-body text-[15px] leading-relaxed text-text-body">
          Companies also call it: {job.alsoCalled.join(', ')}.
        </p>
        <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          <div>
            <Heading>What you do</Heading>
            <BulletList items={job.work} icon={ChevronRight} />
          </div>
          <div>
            <Heading>What companies ask for</Heading>
            <BulletList items={job.asks} icon={ChevronRight} />
          </div>
        </div>
        <dl className="mt-8 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
          {[['Pay for freshers', job.pay], ['Where you work', job.where], ['Who can apply', job.apply]].map(([name, text]) => (
            <div key={name} className="bg-bg-panel p-5">
              <dt className="font-body text-sm font-semibold text-text-primary">{name}</dt>
              <dd className="mt-1.5 font-body text-sm leading-relaxed text-text-body">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 font-body text-[13px] leading-relaxed text-text-secondary">
          From job adverts on{' '}
          {job.sources.map(({ name, url }, i) => (
            <span key={url}>{i > 0 && (i === job.sources.length - 1 ? ' and ' : ', ')}<a href={url} target="_blank" rel="noopener noreferrer" className="underline hover:text-text-primary">{name}</a></span>
          ))}
          , checked on {job.checked ?? JOBS_CHECKED}. Adverts change, and some of them are for sales or service work. Ask about pay, travel and site work in your interview.
        </p>
      </div>
    </details>
  )
}
