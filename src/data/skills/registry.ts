import type { Skill } from '@/types/skills'
import { automation } from '@/data/skills/automation'
import { electrical } from '@/data/skills/electrical'
import { electronics } from '@/data/skills/electronics'
import { embedded } from '@/data/skills/embedded'
import { iot } from '@/data/skills/iot'
import { pcb } from '@/data/skills/pcb'
import { robotics } from '@/data/skills/robotics'
import { toSkill } from '@/data/skills/topic'
import { vision } from '@/data/skills/vision'
import { vlsi } from '@/data/skills/vlsi'

export const TOPIC_FILES = { electronics, embedded, iot, robotics, vision, electrical, automation, pcb, vlsi }

/** Every roadmap topic by its ID. The ID is saved in students' progress: rename titles, never IDs. */
const TOPICS = Object.assign({}, ...Object.values(TOPIC_FILES)) as typeof TOPIC_FILES[keyof typeof TOPIC_FILES]

export const TOPIC_IDS = Object.keys(TOPICS)

export function getSkill(id: string): Skill | undefined {
  return Object.hasOwn(TOPICS, id) ? toSkill(id, TOPICS[id]) : undefined
}
