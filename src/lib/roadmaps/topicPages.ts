import { TOPIC_FILES, getSkill } from '@/data/skills/registry'
import { ROADMAPS } from '@/lib/roadmaps/data'

const FIELD_NAMES: Record<keyof typeof TOPIC_FILES, string> = {
  electronics: 'Electronics',
  embedded: 'Embedded systems',
  iot: 'Internet of Things (IoT)',
  electrical: 'Electrical engineering',
  automation: 'Industrial automation',
  pcb: 'PCB design',
  vlsi: 'VLSI and chip design',
  robotics: 'Robotics',
  vision: 'Computer vision and AI',
}

/** Every topic page, grouped by field. */
export const TOPIC_FIELDS = Object.entries(FIELD_NAMES).map(([key, name]) => ({
  name,
  topics: Object.keys(TOPIC_FILES[key as keyof typeof TOPIC_FILES]).map((id) => {
    const { title, description } = getSkill(id)!
    return { id, title, description }
  }),
}))

/** Where a topic belongs: its roadmaps, and the topics before and after it in any of them. */
export function topicContext(id: string) {
  const roadmaps = Object.values(ROADMAPS).filter((r) => r.skills.includes(id))
  const connections = roadmaps.flatMap((r) => r.connections)
  const links = (ids: string[]) => [...new Set(ids)].map((topic) => ({ id: topic, title: getSkill(topic)!.title }))
  return {
    roadmaps: roadmaps.map((r) => ({ slug: r.id, title: r.title })),
    before: links(connections.filter((c) => c.target === id).map((c) => c.source)),
    after: links(connections.filter((c) => c.source === id).map((c) => c.target)),
  }
}

/**
 * Interview question pages, by address. PLC, automation and electrical questions are left out on
 * purpose: DeltaV Lab already has those guides, and two of our pages would compete in search.
 */
export const INTERVIEW_PAGES: Record<string, { roadmap: string; name: string }> = {
  'embedded-systems': { roadmap: 'embedded-systems-engineer', name: 'Embedded Systems' },
  electronics: { roadmap: 'electronics-engineer', name: 'Electronics Engineer' },
  vlsi: { roadmap: 'vlsi-engineer', name: 'VLSI' },
  iot: { roadmap: 'iot-engineer', name: 'IoT' },
  'pcb-design': { roadmap: 'pcb-design-engineer', name: 'PCB Design' },
  robotics: { roadmap: 'robotics-engineer', name: 'Robotics' },
  'computer-vision': { roadmap: 'computer-vision-engineer', name: 'Computer Vision' },
}

/** A page's questions, by roadmap stage and topic. Null when there is no such page. */
export function interviewPage(slug: string) {
  if (!Object.hasOwn(INTERVIEW_PAGES, slug)) return null
  const { roadmap: roadmapId, name } = INTERVIEW_PAGES[slug]
  const roadmap = ROADMAPS[roadmapId]
  const stages = roadmap.stages.map((stage) => ({
    title: stage.title,
    topics: [...stage.topics, ...(stage.pickOne ?? [])].map((id) => {
      const { title, questions } = getSkill(id)!
      return { id, title, questions }
    }),
  }))
  return { name, roadmap, stages, count: stages.flatMap((s) => s.topics).reduce((n, t) => n + t.questions.length, 0) }
}

export const LAB_INTERVIEW_GUIDES = [
  { title: 'PLC interview questions', path: 'plc-interview-questions' },
  { title: 'Automation engineer interview questions', path: 'automation-engineer-interview-questions' },
  { title: 'Electrical engineer interview questions', path: 'electrical-engineer-interview-questions' },
]
