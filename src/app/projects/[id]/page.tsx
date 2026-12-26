import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Check, ChevronDown, Clock, TriangleAlert } from 'lucide-react'
import RoadmapArt from '@/components/art/RoadmapArt'
import { BulletList, ResourceCard } from '@/components/roadmaps/TopicParts'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLd from '@/components/seo/JsonLd'
import { PROJECTS, PROJECT_GROUPS, PROJECT_IDS, getProject, isPlc, type IoPoint, type Table } from '@/data/projects'
import { labExercise } from '@/data/skills/lab'
import { LINKS } from '@/data/skills/links'
import { getSkill } from '@/data/skills/registry'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { ORGANIZATION, SITE_URL, pageMetadata, shorten } from '@/lib/site'

/** “IoT Engineer” → “IoT” */
const fieldName = (roadmap: string) => ROADMAPS[roadmap].title.replace(/ Engineer$/, '')

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return PROJECT_IDS.map((id) => ({ id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const project = getProject(id)
  if (!project) return { title: 'Project Not Found | Delta V' }
  const field = fieldName(project.roadmap)
  return pageMetadata({
    title: `${field} Project: ${project.title}`,
    description: shorten(isPlc(project)
      ? `${project.summary} Free PLC project with an I/O list, steps, a ${project.tests.length}-point test sheet and a working program.`
      : `${project.summary} Free ${field} project with a parts list, steps${project.code ? ', code' : ''} and a ${project.tests.length}-point test sheet.`),
    path: `/projects/${id}`,
    type: 'project',
    imageTitle: project.title,
  })
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section>
    <h2 className="mb-4 font-display text-xl font-semibold text-text-primary">{title}</h2>
    {children}
  </section>
)

/** Kept closed, so that the page shows what to do now and not everything at once. */
const Folded = ({ title, note, children }: { title: string; note: string; children: React.ReactNode }) => (
  <details className="group rounded-xl border border-border bg-bg-secondary">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
      <span>
        <h2 className="font-display text-lg font-semibold text-text-primary">{title}</h2>
        <span className="mt-0.5 block font-body text-sm text-text-secondary">{note}</span>
      </span>
      <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition-transform group-open:rotate-180" />
    </summary>
    <div className="px-5 pb-5">{children}</div>
  </details>
)

const Numbered = ({ items }: { items: string[] }) => (
  <ol className="space-y-3">
    {items.map((item, i) => (
      <li key={item} className="flex gap-3 font-body text-[15px] leading-relaxed text-text-body">
        <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-dim font-body text-[13px] font-semibold text-accent">{i + 1}</span>
        <span className="min-w-0">{item}</span>
      </li>
    ))}
  </ol>
)

const cell = 'block px-4 sm:table-cell sm:py-3 sm:align-top'

/** A table on a computer, a list of small cards on a phone. */
const IoTable = ({ name, points }: { name: string; points: IoPoint[] }) => (
  <div className="overflow-hidden rounded-xl border border-border bg-bg-secondary">
    <table className="block w-full font-body text-[15px] text-text-body sm:table sm:table-fixed">
      <caption className="block border-b border-border px-4 py-3 text-left font-semibold text-text-primary sm:table-caption">{name}</caption>
      <thead className="sr-only sm:not-sr-only sm:table-header-group">
        <tr className="text-left text-[13px] text-text-secondary">
          {['Tag', 'Address', 'Device', 'Signal'].map((head, i) => (
            <th key={head} scope="col" className={`px-4 pt-3 font-medium ${['sm:w-[21%]', 'sm:w-[17%]', '', 'sm:w-[25%]'][i]}`}>{head}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block divide-y divide-border sm:table-row-group">
        {points.map(([tag, address, device, meaning]) => (
          <tr key={tag} className="block py-3 sm:table-row sm:py-0">
            <th scope="row" className="inline-block pl-4 pr-2 text-left font-semibold text-text-primary sm:table-cell sm:px-4 sm:py-3 sm:align-top">{tag}</th>
            <td className="inline-block text-text-secondary sm:table-cell sm:px-4 sm:py-3 sm:align-top">{address}</td>
            <td className={cell}>{device}</td>
            <td className={`${cell} text-text-secondary`}>{meaning}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

/** Any table: the first column names the row. On a phone each row becomes a small card. */
const DataTable = ({ table: { name, columns, rows, note } }: { table: Table }) => (
  <div>
    <div className="overflow-hidden rounded-xl border border-border bg-bg-secondary">
      <table className="block w-full font-body text-[15px] text-text-body sm:table">
        <caption className="block border-b border-border px-4 py-3 text-left font-semibold text-text-primary sm:table-caption">{name}</caption>
        <thead className="sr-only sm:not-sr-only sm:table-header-group">
          <tr className="text-left text-[13px] text-text-secondary">
            {columns.map((column) => <th key={column} scope="col" className="px-4 pt-3 font-medium">{column}</th>)}
          </tr>
        </thead>
        <tbody className="block divide-y divide-border sm:table-row-group">
          {rows.map(([first, ...rest]) => (
            <tr key={first} className="block py-3 sm:table-row sm:py-0">
              <th scope="row" className="block px-4 text-left font-semibold text-text-primary sm:table-cell sm:py-3 sm:align-top">{first}</th>
              {rest.map((value, i) => <td key={columns[i + 1]} className={`${cell} [overflow-wrap:anywhere] ${value ? '' : 'hidden'}`}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {note && <p className="mt-3 font-body text-sm leading-relaxed text-text-secondary">{note}</p>}
  </div>
)

const Source = ({ name, children }: { name: string; children: string }) => (
  // Focusable, so that a keyboard can scroll it sideways.
  <pre tabIndex={0} aria-label={name} className="overflow-x-auto rounded-lg border border-border bg-bg-primary p-4 font-mono text-[13px] leading-relaxed text-text-primary">{children}</pre>
)

export default async function ProjectPage({ params }: Props) {
  const { id } = await params
  const project = getProject(id)
  if (!project) notFound()
  const field = fieldName(project.roadmap)
  const { ids } = PROJECT_GROUPS.find((group) => group.roadmap === project.roadmap)!
  const next = ids[ids.indexOf(id) + 1]
  const topics = project.topics.map((topic, i) => (
    <span key={topic}>{i > 0 && ', '}<Link href={`/topics/${topic}`} className="text-accent underline">{getSkill(topic)!.title}</Link></span>
  ))
  const warning = isPlc(project)
    ? 'Build it in the simulator, or with 24 V lamps in place of the motor. Never wire mains voltage (230 V or 415 V) without a trained person beside you.'
    : project.warning

  return (
    <article className="mx-auto max-w-4xl px-4 pb-24 pt-6 sm:px-6">
      <JsonLd data={{
        '@type': 'LearningResource',
        name: `${field} project: ${project.title}`,
        description: project.summary,
        url: `${SITE_URL}/projects/${id}`,
        inLanguage: 'en',
        isAccessibleForFree: true,
        learningResourceType: 'Project',
        educationalLevel: project.level,
        teaches: project.topics.map((topic) => getSkill(topic)!.title),
        provider: ORGANIZATION,
      }} />
      <Breadcrumbs items={[
        { name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }, { name: project.title, path: `/projects/${id}` },
      ]} />

      <header className="mt-3 flex items-start gap-6 rounded-2xl bg-hero p-5 sm:p-8">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[1.75rem] font-bold leading-tight text-white sm:text-4xl">{project.title}</h1>
          <p className="mt-3 font-body text-base leading-relaxed text-white/80">{project.summary}</p>
          <p className="mt-3 flex items-center gap-1.5 font-body text-sm text-white/70">
            <Clock aria-hidden="true" className="h-4 w-4" /> {project.level} · about {project.hours} hours
          </p>
        </div>
        <RoadmapArt id={id} className="hidden w-48 sm:block" />
      </header>

      <div className="mt-10 space-y-12">
        <Section title={isPlc(project) ? 'What the machine must do' : 'What it must do'}><Numbered items={project.must} /></Section>

        <Section title="What you need">
          {isPlc(project) ? (
            <p className="font-body text-[15px] leading-relaxed text-text-body">
              A computer and one PLC simulator: <a href={LINKS.openplc.url} target="_blank" rel="noopener noreferrer" className="text-accent underline">OpenPLC</a> (free),{' '}
              <a href={LINKS.codesysStore.url} target="_blank" rel="noopener noreferrer" className="text-accent underline">CODESYS</a> (free, for Windows) or{' '}
              <a href={LINKS.tiaTrial.url} target="_blank" rel="noopener noreferrer" className="text-accent underline">Siemens TIA Portal</a> (21-day trial). Know these topics first: {topics}.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-border rounded-xl border border-border bg-bg-secondary">
                {project.parts.map(([part, note]) => (
                  <li key={part} className="px-4 py-3 font-body text-[15px] leading-relaxed">
                    <span className="block font-medium text-text-primary">{part}</span>
                    {note && <span className="block text-text-secondary">{note}</span>}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-body text-[15px] leading-relaxed text-text-body">Know these topics first: {topics}.</p>
              <div className="mt-4 flex flex-col gap-3">{project.tools.map((tool) => <ResourceCard key={tool} {...LINKS[tool]} />)}</div>
            </>
          )}
          {warning && (
            <p className="mt-4 flex items-start gap-3 rounded-xl border border-border bg-bg-secondary p-4 font-body text-[15px] leading-relaxed text-text-body">
              <TriangleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <span>{warning}</span>
            </p>
          )}
        </Section>

        {isPlc(project) ? (
          <Section title="Inputs and outputs">
            <div className="space-y-4">
              <IoTable name="Inputs" points={project.inputs} />
              <IoTable name="Outputs" points={project.outputs} />
            </div>
            <p className="mt-3 font-body text-sm leading-relaxed text-text-secondary">
              NO means the contact is open until used, NC means it is closed until used. Addresses are examples in the Siemens style. Yours depend on your PLC.
            </p>
          </Section>
        ) : (
          <Section title={project.tables.length > 1 ? 'Plan it' : project.tables[0].name}>
            <div className="space-y-6">{project.tables.map((table) => <DataTable key={table.name} table={table} />)}</div>
          </Section>
        )}

        <Section title="Build it"><Numbered items={project.steps} /></Section>

        <Section title="Test it">
          <p className="mb-4 font-body text-[15px] leading-relaxed text-text-body">
            {isPlc(project) ? 'Engineers prove a machine with a test sheet before they hand it over.' : 'Engineers prove their work with a test sheet before they call it finished.'} Copy this one, add a column for your result, and keep it as proof.
          </p>
          <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-bg-secondary">
            {project.tests.map(([action, result], i) => (
              <li key={action} className="grid gap-1 p-4 font-body text-[15px] leading-relaxed sm:grid-cols-2 sm:gap-6">
                <span className="font-medium text-text-primary">{i + 1}. {action}</span>
                <span className="text-text-body">{result}</span>
              </li>
            ))}
          </ol>
        </Section>

        <div className="space-y-3">
          {isPlc(project) ? (
            <Folded title="Compare with our program" note="Write yours first. This one passes every test above.">
              <p className="mb-4 font-body text-sm leading-relaxed text-text-secondary">
                It is in Structured Text. To draw it in ladder, read one line as one rung: AND is contacts in series, OR is contacts in parallel, NOT is a closed contact, and the name before := is the coil.
                {project.program.includes('END_IF') && ' IF and CASE become compare blocks with SET, RESET or MOVE.'}
                {project.program.includes('CTU') && ' In CODESYS, the counter input R is called RESET.'}
              </p>
              <Source name="Program">{project.program}</Source>
            </Folded>
          ) : project.code && (
            <Folded title="Compare with our code" note="Write yours first, then look at the differences.">
              <div className="space-y-6">
                {project.code.map(({ name, about, source }) => (
                  <div key={name}>
                    <h3 className="font-body text-[15px] font-semibold text-text-primary">{name}</h3>
                    <p className="mb-2 font-body text-sm leading-relaxed text-text-secondary">{about}</p>
                    <Source name={name}>{source}</Source>
                  </div>
                ))}
              </div>
            </Folded>
          )}
          <Folded title="Common mistakes" note="Check your work for these."><BulletList items={project.mistakes} icon={TriangleAlert} /></Folded>
          <Folded title="Interview questions" note="What they ask when this project is on your resume.">
            <div className="space-y-5">
              {project.qa.map(([question, answer]) => (
                <div key={question}>
                  <h3 className="font-body text-base font-semibold text-text-primary">{question}</h3>
                  <p className="mt-1 font-body text-[15px] leading-relaxed text-text-body">{answer}</p>
                </div>
              ))}
            </div>
          </Folded>
        </div>

        <Section title="Show it">
          <p className="mb-4 font-body text-[15px] leading-relaxed text-text-body">Make a GitHub repository with these files:</p>
          <BulletList icon={Check} items={[
            ...(isPlc(project) ? [
              'README: what the machine does, one screenshot, and how to run it',
              'The input and output list, and your wiring drawing as a PDF',
              'The program: the project file and a PDF print',
            ] : [
              'README: what it does, one good picture, and how to run or build it',
              project.code ? 'Your code, with a comment on every part that is not obvious' : 'Your design files, and the schematic as a PDF',
              'Your calculations, with the values you measured next to them',
            ]),
            'Your filled test sheet, with the failures you found and fixed',
            'A 1-minute video of the test',
          ]} />
          <div className="mt-5 rounded-xl border border-border bg-bg-secondary p-5">
            <p className="font-body text-sm font-semibold text-text-primary">A line for your resume, once every test passes</p>
            <p className="mt-1.5 font-body text-[15px] leading-relaxed text-text-body">{project.resume}</p>
          </div>
          <p className="mt-5 font-body text-[15px] leading-relaxed text-text-body"><strong className="text-text-primary">Want to go further?</strong> {project.extra}</p>
        </Section>

        {isPlc(project) ? (
          <Section title="Practise the parts in DeltaV Lab">
            <div className="flex flex-col gap-3">{project.lab.map((exercise) => <ResourceCard key={exercise} {...labExercise(exercise)} />)}</div>
          </Section>
        ) : (
          <Section title="How we checked this project">
            <p className="font-body text-[15px] leading-relaxed text-text-body">{project.checked}</p>
          </Section>
        )}

        <p className="font-body text-[15px]">
          <Link href={next ? `/projects/${next}` : `/roadmaps/${project.roadmap}`} className="inline-flex items-center gap-2 font-semibold text-accent hover:text-accent-light">
            {next ? `Next project: ${PROJECTS[next].title}` : `Back to the ${ROADMAPS[project.roadmap].title} roadmap`} <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </p>
      </div>
    </article>
  )
}
