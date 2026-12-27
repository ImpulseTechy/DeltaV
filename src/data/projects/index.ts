import { ELECTRICAL_PROJECTS } from '@/data/projects/electrical'
import { ELECTRONICS_PROJECTS } from '@/data/projects/electronics'
import { EMBEDDED_PROJECTS } from '@/data/projects/embedded'
import { IOT_PROJECTS } from '@/data/projects/iot'
import { PCB_PROJECTS } from '@/data/projects/pcb'
import { PLC_PROJECTS } from '@/data/projects/plc'
import { ROBOTICS_PROJECTS } from '@/data/projects/robotics'
import { VISION_PROJECTS } from '@/data/projects/vision'
import { VLSI_PROJECTS } from '@/data/projects/vlsi'
import type { Project } from '@/data/projects/types'

export { isPlc } from '@/data/projects/types'
export type { IoPoint, MakerProject, PlcProject, Project, Table } from '@/data/projects/types'

export const PROJECTS: Record<string, Project> = {
  ...PLC_PROJECTS, ...ELECTRICAL_PROJECTS, ...EMBEDDED_PROJECTS, ...IOT_PROJECTS, ...ELECTRONICS_PROJECTS,
  ...PCB_PROJECTS, ...VLSI_PROJECTS, ...ROBOTICS_PROJECTS, ...VISION_PROJECTS,
}

export const PROJECT_IDS = Object.keys(PROJECTS)

/** The projects in groups, one for each roadmap, in the order to build them. */
export const PROJECT_GROUPS = [...new Set(PROJECT_IDS.map((id) => PROJECTS[id].roadmap))]
  .map((roadmap) => ({ roadmap, ids: PROJECT_IDS.filter((id) => PROJECTS[id].roadmap === roadmap) }))

export function getProject(id: string): Project | undefined {
  return Object.hasOwn(PROJECTS, id) ? PROJECTS[id] : undefined
}

/** What a list needs, without the full brief. */
export const projectSummary = (id: string) => {
  const { title, summary, level, hours } = PROJECTS[id]
  return { id, title, summary, level, hours }
}
