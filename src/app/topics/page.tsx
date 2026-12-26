import Link from 'next/link'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import TopicSearch from '@/components/roadmaps/TopicSearch'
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-24">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Topics', path: '/topics' }]} />
      <h1 className="mt-6 font-display text-4xl md:text-5xl font-semibold leading-tight text-text-primary">All topics</h1>
      <p className="mt-4 max-w-2xl font-body text-lg leading-relaxed text-text-body">
        {TOPIC_IDS.length} free topics with key points, practice and interview questions.
        Not sure where to begin? <Link href="/roadmaps" className="text-accent underline">Follow a roadmap</Link>.
      </p>
      <TopicSearch fields={TOPIC_FIELDS} />
    </div>
  )
}
