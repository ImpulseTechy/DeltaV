export type SkillDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export type ResourceKind = 'lab' | 'simulator' | 'course' | 'video' | 'guide' | 'docs' | 'book' | 'tool'

export interface Resource {
  kind: ResourceKind
  title: string
  /** Who publishes it. */
  source: string
  url: string
}

/** One roadmap topic, ready to show. Written as a `Topic` in src/data/skills. */
export interface Skill {
  id: string
  title: string
  icon: string
  difficulty: SkillDifficulty
  /** Study and practice time for someone who knows the topics before it. */
  hours: number
  description: string
  whyLearnThis: string
  learningOutcomes: string[]
  /** The facts, formulas and values worth remembering. */
  keyPoints: string[]
  exercises: string[]
  project: { title: string; description: string }
  questions: { question: string; answer: string }[]
  resources: Resource[]
}

export interface CareerPathConnection {
  /** The topic to finish first. */
  source: string
  target: string
}

export interface CareerPath {
  id: string
  title: string
  description: string
  skills: string[]
  connections: CareerPathConnection[]
}
