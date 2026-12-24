import type { CareerPath, Skill } from '@/types/skills'
import { getSkill } from '@/data/skills/registry'
import automation from '@/data/roadmaps/automation-engineer.json'
import computerVision from '@/data/roadmaps/computer-vision-engineer.json'
import eee from '@/data/roadmaps/eee-automation.json'
import electronics from '@/data/roadmaps/electronics-engineer.json'
import embedded from '@/data/roadmaps/embedded-systems-engineer.json'
import iot from '@/data/roadmaps/iot-engineer.json'
import pcb from '@/data/roadmaps/pcb-design-engineer.json'
import robotics from '@/data/roadmaps/robotics-engineer.json'
import vlsi from '@/data/roadmaps/vlsi-engineer.json'

/** Every roadmap that is live, by URL slug. */
export const ROADMAPS: Record<string, CareerPath> = {
  'eee-automation': eee,
  'electronics-engineer': electronics,
  'embedded-systems-engineer': embedded,
  'iot-engineer': iot,
  'robotics-engineer': robotics,
  'automation-engineer': automation,
  'pcb-design-engineer': pcb,
  'vlsi-engineer': vlsi,
  'computer-vision-engineer': computerVision,
}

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
