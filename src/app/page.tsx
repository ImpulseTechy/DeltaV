import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock, Languages, Video } from 'lucide-react'
import Button from '@/components/ui/Button'
import LinkArrow from '@/components/ui/LinkArrow'
import RoadmapArt from '@/components/art/RoadmapArt'
import HeroScene from '@/components/art/HeroScene'
import RoadmapCard from '@/components/roadmaps/RoadmapCard'
import { TOPIC_IDS, getSkill } from '@/data/skills/registry'
import BranchLink from '@/components/roadmaps/BranchLink'
import { BRANCHES } from '@/lib/roadmaps/branch'
import { roadmapsOf } from '@/lib/roadmaps/data'
import JsonLd from '@/components/seo/JsonLd'
import { CONTACT_EMAIL, LAB_URL, ORGANIZATION, SITE_URL, SOCIAL_URLS, pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Free ECE/EEE Roadmaps, Virtual Lab & Workshops',
  description: 'Free career roadmaps, a virtual electrical lab and hands-on college workshops for ECE and EEE students in India. Live courses are coming soon.',
  path: '/',
})

const link = 'text-accent underline'

const STATS = [
  [roadmapsOf('job').length + roadmapsOf('skill').length, 'roadmaps'],
  [TOPIC_IDS.length, 'topics'],
  [TOPIC_IDS.reduce((sum, id) => sum + getSkill(id)!.questions.length, 0), 'interview questions'],
]

const HOW = [
  ['Choose a job', 'See the work, the pay and who can apply.'],
  ['Learn in order', 'One topic at a time, basics first.'],
  ['Build and test', 'Projects with parts, steps and a test sheet.'],
  ['Get interview ready', 'Notes, questions and a resume template.'],
]

const CALL = [
  { Icon: Clock, text: '20 minutes' },
  { Icon: Video, text: 'Google Meet' },
  { Icon: Languages, text: 'English, Hindi, Marathi' },
]

export default function Home() {
  return (
    <div className="w-full bg-bg-primary">
      <JsonLd data={{
        '@graph': [
          {
            ...ORGANIZATION,
            alternateName: 'DeltaV',
            description: metadata.description,
            logo: `${SITE_URL}/icon.png`,
            email: CONTACT_EMAIL,
            parentOrganization: { '@type': 'Organization', name: 'Orbital Research Lab' },
            sameAs: Object.values(SOCIAL_URLS),
          },
          { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Delta V', alternateName: 'DeltaV', url: SITE_URL, inLanguage: 'en', publisher: { '@id': ORGANIZATION['@id'] } },
        ],
      }} />
      <div className="mx-auto max-w-6xl px-3 pt-3 pb-20 sm:px-6 sm:pt-6">
        <section className="grid items-center gap-8 rounded-2xl bg-hero p-5 pt-8 sm:rounded-3xl sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          <div>
            <h1 className="font-display text-[clamp(1.5rem,7vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-white">
              Don’t stop at theory. <span className="block text-orange">Start building systems.</span>
            </h1>
            <p className="mt-4 max-w-lg font-body text-base leading-relaxed text-white/75 sm:text-lg">
              Free roadmaps that show what to learn, in what order, with practice and interview questions.
            </p>
            <h2 className="mt-7 font-body text-base font-semibold tracking-normal text-white">What are you studying?</h2>
            <div className="mt-3 grid max-w-lg grid-cols-2 gap-3">
              {BRANCHES.map(({ id, name, full }) => (
                <BranchLink key={id} branch={id} className="flex items-center justify-between gap-2 rounded-xl bg-orange px-4 py-3 text-ink transition-colors hover:bg-orange-light focus-visible:outline-white">
                  <span className="self-start">
                    <span className="block font-display text-xl font-bold">{name}</span>
                    <span className="block font-body text-[13px] font-medium leading-snug">{full}</span>
                  </span>
                  <LinkArrow className="text-ink">
                    <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0" />
                  </LinkArrow>
                </BranchLink>
              ))}
            </div>
            <p className="mt-4 font-body text-sm text-white/75">
              Another branch? <BranchLink branch="all" className="font-semibold text-white underline underline-offset-4">See all roadmaps</BranchLink>
            </p>
            <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-5">
              {STATS.map(([number, name]) => (
                <div key={name} className="flex flex-col-reverse">
                  <dt className="font-body text-[13px] text-white/70">{name}</dt>
                  <dd className="font-display text-xl font-bold text-white">{number}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroScene />
        </section>

        <section className="mt-12" aria-labelledby="how">
          <h2 id="how" className="sr-only">How it works</h2>
          <ol className="grid grid-cols-2 gap-x-0 gap-y-7 lg:grid-cols-4">
            {HOW.map(([name, text]) => (
              <li key={name} className="pr-4">
                <span aria-hidden="true" className="mb-3 flex items-center gap-2 after:h-px after:flex-1 after:bg-border-light/60"><span className="h-2.5 w-2.5 rounded-full bg-orange" /></span>
                <h3 className="font-display text-base font-bold text-text-primary sm:text-lg">{name}</h3>
                <p className="mt-0.5 font-body text-sm leading-relaxed text-text-secondary">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="mentor" className="mt-12 grid overflow-hidden rounded-2xl border border-border bg-bg-secondary sm:grid-cols-[13rem_1fr] lg:grid-cols-[17rem_1fr]">
          <div className="relative aspect-[4/3] sm:aspect-auto">
            <Image src="/mentors/yogesh-bawane.webp" alt="Yogesh Bawane, robotics engineer, soldering a circuit" fill sizes="(min-width: 1024px) 17rem, (min-width: 640px) 13rem, 100vw" className="object-cover object-[60%_32%]" />
          </div>
          <div className="flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex-1">
              <h2 id="mentor" className="font-display text-xl font-bold text-text-primary sm:text-2xl">Feeling stuck? Talk to an engineer</h2>
              <p className="mt-2 font-body text-[15px] leading-relaxed text-text-secondary">
                Book a free 1:1 call with Yogesh Bawane, a robotics engineer who studied electrical engineering. Ask about jobs, projects or your resume, and leave with three clear next steps.
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-body text-sm font-medium text-text-primary">
                {CALL.map(({ Icon, text }) => (
                  <li key={text} className="flex items-center gap-2"><Icon aria-hidden="true" className="h-4 w-4 text-accent" />{text}</li>
                ))}
              </ul>
            </div>
            <div className="shrink-0 lg:text-center">
              <Button size="lg" href="/mentors" className="w-full sm:w-auto">Book a free call</Button>
              <p className="mt-2 text-center font-body text-[13px] text-text-secondary sm:text-left lg:text-center">Free for the first 16 students</p>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-xl font-bold text-text-primary sm:text-2xl">Already know the job you want?</h2>
          <p className="mt-1 font-body text-[15px] text-text-secondary">
            Open its roadmap and start from the first step. Don’t know yet? <Link href="/find-your-roadmap" className={link}>Answer 5 questions</Link>.
          </p>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {roadmapsOf('job').map(({ id, title, summary }) => <li key={id}><RoadmapCard id={id} title={title} summary={summary} /></li>)}
            {roadmapsOf('skill').map(({ id, title, summary }) => <li key={id}><RoadmapCard id={id} title={title} summary={summary} note="One skill, used in several jobs" /></li>)}
          </ul>
        </section>

        <section className="mt-14 flex flex-col gap-5 rounded-2xl border border-border bg-bg-secondary p-5 sm:p-6 md:flex-row md:items-center md:gap-7">
          <RoadmapArt id="lab" className="w-full sm:w-52" />
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold text-text-primary sm:text-2xl">Practise in DeltaV Lab</h2>
            <p className="mt-2 font-body text-[15px] leading-relaxed text-text-secondary">
              Wire motor starters, switchgear, drives and PLC panels in your browser, then press Simulate to see if they work.
            </p>
            <p className="mt-2 font-body text-[15px] leading-relaxed text-text-secondary">
              All 7 labs are free. Open the Motor Control Lab without signing in; the others ask for a free Google sign-in.
            </p>
          </div>
          <Button size="lg" href={LAB_URL} className="shrink-0">Open DeltaV Lab →</Button>
        </section>

        <p className="mt-8 font-body text-[15px] leading-relaxed text-text-secondary">
          Teaching at a college? <Link href="/workshops" className={link}>See our workshops</Link>. Want to learn live? <Link href="/courses" className={link}>Courses are coming</Link>.
        </p>
      </div>
    </div>
  )
}
