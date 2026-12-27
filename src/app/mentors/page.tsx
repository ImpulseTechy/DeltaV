import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, ChevronDown, CircuitBoard, Clock, Compass, FileUser, Languages, Video } from 'lucide-react'
import BookingCalendar from '@/components/mentors/BookingCalendar'
import Button from '@/components/ui/Button'
import { CONTACT_EMAIL, MENTOR_BOOKING_URL, SOCIAL_URLS, pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Free 1:1 Career Calls for ECE and EEE Students',
  description: 'Stuck in ECE or EEE? Book a free 20-minute call with an engineer who works in the industry. Get help with jobs, skills, resume and portfolio.',
  path: '/mentors',
  imageTitle: 'Talk to an engineer who works in the industry',
})

const link = 'text-accent underline'
const lightLink = 'font-medium text-white underline underline-offset-4'

const FACTS = [
  { Icon: Clock, text: '20 minutes' },
  { Icon: Video, text: 'Google Meet' },
  { Icon: Languages, text: 'English, Hindi, Marathi' },
]

/** An example of the message after a call. The job and the project are real pages of this site. */
const NEXT_STEPS = [
  { Icon: Compass, title: 'Pick one job', text: 'Electrical Maintenance Engineer' },
  { Icon: CircuitBoard, title: 'Build one project', text: 'Motor health check' },
  { Icon: FileUser, title: 'Fix your resume', text: 'One page, with your project on it' },
]

/** The mentor's own way, oldest first. */
const PATH = [
  ['Studied', 'Electrical engineering'],
  ['Worked as', 'Service engineer, 1 year'],
  ['Now', 'Robotics engineer'],
]

const HELP = [
  { Icon: Compass, title: 'Find your direction', text: 'Which jobs ECE and EEE students can do, and how to change your field.' },
  { Icon: CircuitBoard, title: 'Prepare for the job', text: 'What to study, which projects to build and where to apply.' },
  { Icon: FileUser, title: 'Get noticed', text: 'Your resume, GitHub, portfolio and LinkedIn.' },
]

const STEPS = [
  ['Pick a time.', 'Monday to Friday at 8 PM, or on the weekend.'],
  ['Send your one main question.', 'Add your resume or portfolio link if you want it checked.'],
  ['Join on Google Meet.', 'After the call, you get your three next steps in a message.'],
]

const FAQ: [question: string, answer: React.ReactNode][] = [
  ['Is it really free?', 'Yes, for the first 16 students. Later calls may be paid, and you will always see the price before you book.'],
  ['Will you get me a job?', 'No. This is guidance, not a job guarantee. You get honest advice and a clear plan.'],
  ['What if I can’t come?', 'Please cancel or change your time from the booking email, so another student can take the seat.'],
  ['What if you miss the call?', 'If I miss the call, you get another slot, always.'],
  ['What should I keep ready?', 'One clear question. If you share a resume, remove your home address and phone number first.'],
  ['Are you an engineer working in the industry?', <>More mentors will join soon. Write to <a href={`mailto:${CONTACT_EMAIL}`} className={link}>{CONTACT_EMAIL}</a>.</>],
]

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display text-xl font-bold text-text-primary sm:text-2xl">{children}</h2>
)

export default function MentorsPage() {
  return (
    <div className="mx-auto max-w-6xl px-3 pb-20 pt-3 sm:px-6 sm:pt-6">
      <section className="grid items-center gap-8 rounded-2xl bg-hero p-5 pt-8 sm:rounded-3xl sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <h1 className="font-display text-[clamp(1.6rem,7vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-balance text-white">
            Talk to an engineer <span className="text-orange sm:block">who works in the industry</span>
          </h1>
          <p className="mt-4 max-w-lg font-body text-base leading-relaxed text-white/75 sm:text-lg">
            Stuck in your studies, or not sure which job to aim for? Book a free 20-minute call and leave with three clear next steps.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            {MENTOR_BOOKING_URL && <Button size="lg" href="#pick-a-time">Book a free call</Button>}
            <span className="font-body text-sm text-white/75">Free for the first 16 students</span>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-5">
            {FACTS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2 font-body text-sm font-medium text-white">
                <Icon aria-hidden="true" className="h-[18px] w-[18px] text-orange" />{text}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-7">
            <h2 className="font-display text-base font-semibold text-ink sm:text-lg">Your three next steps</h2>
            <span className="font-body text-[13px] text-ink/70">Example</span>
          </div>
          <ol className="divide-y divide-ink/10">
            {NEXT_STEPS.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4 px-5 py-5 sm:px-7">
                <Icon aria-hidden="true" strokeWidth={1.75} className="h-6 w-6 shrink-0 text-orange-dark" />
                <div>
                  <h3 className="font-display text-base font-semibold leading-6 text-ink">{title}</h3>
                  <p className="mt-0.5 font-body text-[15px] leading-relaxed text-ink/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-14">
        <Heading>What we can talk about</Heading>
        <div className="mt-5 rounded-2xl border border-border bg-bg-secondary">
          <ul className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {HELP.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-4 p-5 md:block md:p-8">
                <Icon aria-hidden="true" strokeWidth={1.75} className="h-7 w-7 shrink-0 text-accent" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-text-primary md:mt-5">{title}</h3>
                  <p className="mt-1.5 font-body text-[15px] leading-relaxed text-text-secondary">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="border-t border-border px-5 py-4 font-body text-sm text-text-secondary md:px-8">Not covered: GATE and other competitive exams.</p>
        </div>
      </section>

      <section className="mt-14">
        <Heading>Your mentor</Heading>
        <div className="mt-5 grid overflow-hidden rounded-2xl border border-border bg-bg-secondary md:grid-cols-[21rem_1fr]">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[26rem]">
            <Image src="/mentors/yogesh-bawane.webp" alt="Yogesh Bawane soldering a small circuit board at a workbench" fill sizes="(min-width: 768px) 336px, 100vw" className="object-cover object-[60%_32%]" />
          </div>
          <div className="flex flex-col justify-center p-5 sm:p-8 lg:px-10">
            <h3 className="font-display text-2xl font-bold text-text-primary sm:text-3xl">Yogesh Bawane</h3>
            <p className="mb-7 mt-1.5 font-body text-base text-text-secondary">Robotics engineer · Maker of Delta V and ImpulseTech</p>
            <ol className="grid gap-4 sm:grid-cols-3 sm:gap-0">
              {PATH.map(([when, what], i) => (
                <li key={when} className="flex gap-3 sm:block sm:pr-4">
                  <span aria-hidden="true" className={`mt-1 flex items-center gap-2 self-start sm:mb-3 sm:mt-0 ${i < PATH.length - 1 ? 'sm:after:h-px sm:after:flex-1 sm:after:bg-border-light/60' : ''}`}><span className="h-2.5 w-2.5 rounded-full bg-orange" /></span>
                  <div>
                    <p className="font-body text-[13px] text-text-secondary">{when}</p>
                    <p className="font-display text-base font-bold text-text-primary">{what}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-2xl font-body text-base leading-relaxed text-text-body">
              I studied electrical engineering and worked as a service engineer for a year. I always liked electronics, so I moved into robotics, and that is where I work now. If you feel stuck, let’s work out your next step.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="https://www.linkedin.com/in/yogesh-bawane/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border-light px-4 py-2 font-body text-sm font-semibold text-text-primary transition hover:border-accent">
                See my LinkedIn profile <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-accent" />
              </a>
              <p className="font-body text-sm text-text-secondary"><strong className="font-semibold text-text-primary">Languages:</strong> English, Hindi and Marathi</p>
            </div>
          </div>
        </div>
      </section>

      {/* One card: the columns start and end on the same lines, and match the mentor card above. */}
      <div className="mt-14 grid overflow-hidden rounded-2xl border border-border bg-white lg:grid-cols-[21rem_1fr]">
        <section className="flex flex-col bg-hero p-5 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">How it works</h2>
          <ol className="mt-6">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="relative flex gap-4 pb-7 last:pb-0">
                {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[17px] top-9 w-0.5 bg-white/20" />}
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange font-display text-base font-bold text-ink">{i + 1}</span>
                <div className="pt-1">
                  <h3 className="font-display text-base font-semibold text-white">{title}</h3>
                  <p className="mt-1 font-body text-[15px] leading-relaxed text-white/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-t border-white/15 pt-5 font-body text-sm leading-relaxed text-white/75 lg:mt-auto">
            <strong className="block font-semibold text-white">No free slot?</strong>
            All seats may be booked. Follow <a href={SOCIAL_URLS.instagram} target="_blank" rel="noopener noreferrer" className={lightLink}>@deltav_club</a> for the next dates. Until then, start with our free <Link href="/roadmaps" className={lightLink}>roadmaps</Link> and <Link href="/interview-questions" className={lightLink}>interview questions</Link>.
          </p>
        </section>

        {/* White in dark mode too, because Calendly is. */}
        <section id="pick-a-time" className="min-w-0 pb-5 sm:pb-8">
          <h2 className="px-5 pt-5 font-display text-xl font-bold text-ink sm:px-8 sm:pt-8 sm:text-2xl">Pick your time</h2>
          {MENTOR_BOOKING_URL ? (
            <>
              <div className="mt-4"><BookingCalendar url={MENTOR_BOOKING_URL} /></div>
              <p className="mt-3 px-5 text-center font-body text-sm text-ink/75">
                Calendar not showing? <a href={MENTOR_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">Open it in a new tab</a>.
              </p>
            </>
          ) : (
            <p className="mt-4 px-5 font-body text-base text-ink/75 sm:px-8">Booking opens soon.</p>
          )}
        </section>
      </div>

      <section className="mt-14">
        <Heading>Questions</Heading>
        <div className="mt-5 grid items-start gap-3 md:grid-cols-2">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="group rounded-xl border border-border bg-bg-secondary px-5 transition hover:border-border-light">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-base font-semibold text-text-primary [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-5 font-body text-[15px] leading-relaxed text-text-secondary">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
