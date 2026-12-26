import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Button from '@/components/ui/Button'
import LinkArrow from '@/components/ui/LinkArrow'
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
      <section className="px-4 sm:px-6 pt-20 pb-16 sm:pt-28 sm:pb-24 text-center">
        <h1 className="font-display text-4xl sm:text-6xl font-semibold uppercase leading-[1.05] tracking-tight text-text-primary">
          Stop Studying Theory.<br />
          <span className="text-accent light:text-orange-dark">Start Building Systems.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl font-body text-lg leading-relaxed text-text-body">
          Free roadmaps that show what to learn, in what order, with practice and interview questions.
        </p>

        <h2 className="mt-12 font-display text-2xl font-semibold text-text-primary">What are you studying?</h2>
        <div className="mx-auto mt-5 grid max-w-2xl gap-4 sm:grid-cols-2">
          {BRANCHES.map(({ id, name, full }) => (
            <BranchLink key={id} branch={id} className="group flex items-center justify-between gap-4 rounded-xl border border-accent bg-bg-secondary px-6 py-5 text-left transition-colors hover:bg-orange/10">
              <span>
                <span className="block font-display text-3xl font-semibold text-text-primary">{name}</span>
                <span className="font-body text-sm text-text-secondary">{full}</span>
              </span>
              <LinkArrow>
                <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-accent" />
              </LinkArrow>
            </BranchLink>
          ))}
        </div>
        <p className="mt-5 font-body text-[15px] text-text-secondary">
          Another branch, or not sure? <BranchLink branch="all" className={link}>See all roadmaps</BranchLink>
        </p>
      </section>

      <section className="border-t border-border px-4 sm:px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-text-primary">Already know the job you want?</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {roadmapsOf('job').map(({ id, title }) => (
              <li key={id}>
                <Link href={`/roadmaps/${id}`} className="block rounded-full border border-border px-4 py-2 font-body text-[15px] text-text-body transition-colors hover:border-accent hover:text-text-primary">{title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-border px-4 sm:px-6 py-16">
        <div className="mx-auto flex max-w-4xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-text-primary">Practise in DeltaV Lab</h2>
            <p className="mt-2 font-body text-[15px] leading-relaxed text-text-secondary">
              Wire motor starters, switchgear, drives and PLC panels in your browser, then press Simulate to see if they work. It is free.
            </p>
          </div>
          <Button variant="ghost" size="lg" href={LAB_URL} className="shrink-0">Open DeltaV Lab →</Button>
        </div>
      </section>

      <section className="border-t border-border px-4 sm:px-6 py-10">
        <p className="mx-auto max-w-4xl font-body text-[15px] leading-relaxed text-text-secondary">
          Teaching at a college? <Link href="/workshops" className={link}>See our workshops</Link>. Want to learn live? <Link href="/courses" className={link}>Courses are coming</Link>.
        </p>
      </section>
    </div>
  )
}
