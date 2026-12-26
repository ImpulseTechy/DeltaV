import Link from 'next/link'
import ProjectCard from '@/components/roadmaps/ProjectCard'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { PROJECT_GROUPS, projectSummary } from '@/data/projects'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'ECE and EEE Projects with Test Sheets',
  description: 'Free PLC, embedded, IoT, electronics, PCB, VLSI, robotics and computer vision projects, each with a parts list, steps, a test sheet and interview questions.',
  path: '/projects',
})

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]} />
      <h1 className="mt-6 font-display text-3xl font-bold leading-tight text-text-primary md:text-4xl">Projects</h1>
      <p className="mt-4 max-w-2xl font-body text-lg leading-relaxed text-text-body">
        Choose your field and build its projects in order. Each one has a test sheet, so you can prove that it works.
      </p>
      <nav aria-label="Fields" className="mt-6 flex flex-wrap gap-2">
        {PROJECT_GROUPS.map(({ roadmap }) => (
          <a key={roadmap} href={`#${roadmap}`} className="rounded-full border border-border bg-bg-secondary px-4 py-2 font-body text-sm text-text-primary transition hover:border-accent">
            {ROADMAPS[roadmap].title.replace(/ Engineer$/, '')}
          </a>
        ))}
      </nav>
      {PROJECT_GROUPS.map(({ roadmap, ids }) => (
        <section key={roadmap} id={roadmap} className="mt-12 scroll-mt-24">
          <h2 className="font-display text-xl font-semibold text-text-primary">{ROADMAPS[roadmap].title.replace(/ Engineer$/, '')}</h2>
          <p className="mt-1 font-body text-[15px] text-text-body">
            New to this? <Link href={`/roadmaps/${roadmap}`} className="text-accent underline">Follow the roadmap</Link> first.
          </p>
          <ol className="mt-4 grid gap-3 md:grid-cols-2">
            {ids.map((id) => <li key={id}><ProjectCard {...projectSummary(id)} /></li>)}
          </ol>
        </section>
      ))}
    </div>
  )
}
