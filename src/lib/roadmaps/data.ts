import type { Branch, CareerPath, Skill } from '@/types/skills'
import { getSkill } from '@/data/skills/registry'
import automation from '@/data/roadmaps/automation-engineer.json'
import computerVision from '@/data/roadmaps/computer-vision-engineer.json'
import eee from '@/data/roadmaps/eee-automation.json'
import electricalMaintenance from '@/data/roadmaps/electrical-maintenance-engineer.json'
import electronics from '@/data/roadmaps/electronics-engineer.json'
import embedded from '@/data/roadmaps/embedded-systems-engineer.json'
import iot from '@/data/roadmaps/iot-engineer.json'
import pcb from '@/data/roadmaps/pcb-design-engineer.json'
import plc from '@/data/roadmaps/plc.json'
import robotics from '@/data/roadmaps/robotics-engineer.json'
import vlsi from '@/data/roadmaps/vlsi-engineer.json'

type RoadmapFile = Omit<CareerPath, 'skills' | 'kind' | 'bestFor'> & { bestFor: string[] }

const load = (kind: CareerPath['kind'], files: RoadmapFile[]): CareerPath[] => files.map((roadmap) => ({
  ...roadmap, kind, bestFor: roadmap.bestFor as Branch[], skills: roadmap.stages.flatMap((s) => [...s.topics, ...(s.pickOne ?? [])]),
}))

/** Every roadmap that is live, by URL slug. */
export const ROADMAPS: Record<string, CareerPath> = Object.fromEntries([
  ...load('job', [automation, electricalMaintenance, embedded, iot, electronics, pcb, vlsi, robotics, computerVision, eee]),
  ...load('skill', [plc]),
].map((roadmap) => [roadmap.id, roadmap]))

/** The roadmaps to offer students. */
export const roadmapsOf = (kind: CareerPath['kind']) => Object.values(ROADMAPS).filter((r) => r.kind === kind && !r.replacedBy)

/** The jobs that use a skill roadmap. */
export const jobsUsing = (skill: string) => roadmapsOf('job').filter((r) => r.stages.some((s) => s.skill === skill))

/** How many different DeltaV Lab exercises a roadmap's topics link to. */
export const labExerciseCount = (roadmap: CareerPath) =>
  new Set(roadmapSkills(roadmap).flatMap((t) => t.resources.filter((r) => r.kind === 'lab').map((r) => r.url))).size

export function getRoadmap(slug: unknown): CareerPath | null {
  return typeof slug === 'string' && Object.hasOwn(ROADMAPS, slug) ? ROADMAPS[slug] : null
}

/** The topics of a roadmap with their content. Server only: the full topic library is large. */
export function roadmapSkills(roadmap: CareerPath): Skill[] {
  return roadmap.skills.map((id) => {
    const skill = getSkill(id)
    if (!skill) throw new Error(`Roadmap ${roadmap.id}: no content for topic ${id}`)
    return skill
  })
}
