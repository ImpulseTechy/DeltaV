import Link from 'next/link'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { TOPIC_IDS } from '@/data/skills/registry'
import { TOPIC_FIELDS } from '@/lib/roadmaps/topicPages'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'ECE and EEE Topics with Notes and Practice',
  description: `${TOPIC_IDS.length} free topics for ECE and EEE students: electronics, embedded, IoT, PLC, SCADA, PCB, VLSI and robotics, with key points and interview questions.`,
  path: '/topics',
})

export default function TopicsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Topics', path: '/topics' }]} />
      <h1 className="mt-6 font-display text-4xl md:text-5xl font-semibold leading-tight text-white">All topics</h1>
      <p className="mt-4 max-w-2xl font-body text-lg leading-relaxed text-[#D4D4D8]">
        {TOPIC_IDS.length} free topics for ECE and EEE students, each with key points, practice, a project and interview questions.
        Not sure where to begin? <Link href="/roadmaps" className="text-orange underline">Follow a roadmap</Link>.
      </p>
      {TOPIC_FIELDS.map(({ name, topics }) => (
        <section key={name} className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-white mb-5">{name}</h2>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map(({ id, title, description }) => (
              <li key={id}>
                <Link href={`/topics/${id}`} prefetch={false} className="group block">
                  <span className="font-body text-[15px] font-semibold text-white group-hover:text-orange transition-colors">{title}</span>
                  <span className="mt-0.5 block font-body text-sm leading-relaxed text-[#A1A1AA]">{description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
