import Link from 'next/link'
import { Download } from 'lucide-react'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import Button from '@/components/ui/Button'
import { isSignedIn } from '@/lib/auth/signedIn'
import { pageMetadata } from '@/lib/site'
import { TEMPLATES } from '@/lib/templates'

export const metadata = pageMetadata({
  title: 'Resume, Project Report and README Templates',
  description: 'Free templates for ECE and EEE freshers: a one-page resume, a project report and a GitHub README, plus a short guide to put your project online.',
  path: '/templates',
})

const GITHUB_STEPS: [string, string][] = [
  ['Make a free GitHub account', 'Use your real name. This address goes on your resume.'],
  ['One project, one repository', 'Name it after what it does, such as smart-tank-controller. Not “project1”.'],
  ['Fill in the README template', 'Most people read only this page. A photo at the top helps the most.'],
  ['Add your proof', 'The circuit, your test sheet with results, and a 1-minute video.'],
  ['Check for secrets', 'Remove Wi-Fi passwords and keys before the first upload. Git remembers old versions.'],
  ['Pin your best three', 'On your profile, choose Customize your pins. Hide half-finished work.'],
]

export default async function TemplatesPage() {
  const signedIn = await isSignedIn()
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Templates', path: '/templates' }]} />
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl">Templates to show your work</h1>
      <p className="mt-4 font-body text-lg leading-relaxed text-text-body">Fill in the brackets, delete the hints, and you are done.</p>

      <ul className="mt-8 divide-y divide-border rounded-xl border border-border bg-bg-secondary">
        {Object.entries(TEMPLATES).map(([file, { title, about }]) => (
          <li key={file} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
            <div className="min-w-0 flex-1 basis-56">
              <h2 className="font-body text-base font-semibold text-text-primary">{title}</h2>
              <p className="mt-0.5 font-body text-[15px] leading-relaxed text-text-secondary">{about}</p>
            </div>
            {signedIn && (
              <a href={`/templates/${file}`} download className="inline-flex items-center gap-2 rounded-xl border border-border-light px-4 py-2 font-body text-sm font-semibold text-text-primary transition hover:border-accent">
                <Download aria-hidden="true" className="h-4 w-4" /> Download<span className="sr-only"> {title}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
      {!signedIn && (
        <p className="mt-5 flex flex-wrap items-center gap-4">
          <Button href="/auth?next=/templates" size="lg">Sign in free to download</Button>
        </p>
      )}

      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-text-primary">Put your project online in one evening</h2>
        <ol className="mt-5 space-y-4">
          {GITHUB_STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-dim font-body text-sm font-semibold text-accent">{i + 1}</span>
              <p className="font-body text-[15px] leading-relaxed text-text-body"><strong className="block text-text-primary">{title}</strong>{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 font-body text-[15px] leading-relaxed text-text-body">
          Nothing to show yet? <Link href="/projects" className="text-accent underline">Build a project</Link> first. New to Git? Start with <Link href="/topics/version-control" className="text-accent underline">version control</Link>.
        </p>
      </section>
    </div>
  )
}
