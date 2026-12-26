import type { Skill, SkillDifficulty } from '@/types/skills'
import { labExercise, type LabId } from '@/data/skills/lab'
import { LINKS, type LinkId } from '@/data/skills/links'

/** How topics are written in this folder. */
export type Topic = {
  title: string
  icon: string
  level: SkillDifficulty
  /** Study and practice time for someone who knows the topics before it. */
  hours: number
  about: string
  why: string
  /** "After this you can..." */
  learn: string[]
  /** Facts, formulas and values worth remembering. */
  points: string[]
  practice: string[]
  project: [title: string, description: string]
  /** Interview questions with model answers. */
  qa: [question: string, answer: string][]
  lab?: LabId[]
  links: LinkId[]
  /** Where the topic is covered in Bolton's Programmable Logic Controllers. */
  bolton?: string
}

export type Topics = Record<string, Topic>

export function toSkill(id: string, t: Topic): Skill {
  return {
    id,
    title: t.title,
    icon: t.icon,
    difficulty: t.level,
    hours: t.hours,
    description: t.about,
    whyLearnThis: t.why,
    learningOutcomes: t.learn,
    keyPoints: t.points,
    exercises: t.practice,
    project: { title: t.project[0], description: t.project[1] },
    questions: t.qa.map(([question, answer]) => ({ question, answer })),
    resources: [
      ...(t.lab ?? []).map(labExercise),
      ...t.links.map((link) => LINKS[link]),
      ...(t.bolton ? [{ ...LINKS.boltonPlc, source: `${LINKS.boltonPlc.source}, ${t.bolton} (paid)` }] : []),
    ],
  }
}
