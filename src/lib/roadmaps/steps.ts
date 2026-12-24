import type { RoadmapStage } from '@/types/skills'

type IsDone = (topicId: string) => boolean
type Staged = { stages: RoadmapStage[] }

/** Steps in one stage: every topic, plus one for a "pick one" group however many of it are done. */
export function stageSteps(stage: RoadmapStage, isDone: IsDone) {
  const picked = stage.pickOne?.some(isDone) ?? false
  return {
    done: stage.topics.filter(isDone).length + (picked ? 1 : 0),
    total: stage.topics.length + (stage.pickOne ? 1 : 0),
  }
}

export function roadmapSteps(roadmap: Staged, isDone: IsDone) {
  const stages = roadmap.stages.map((stage) => stageSteps(stage, isDone))
  return {
    done: stages.reduce((sum, s) => sum + s.done, 0),
    total: stages.reduce((sum, s) => sum + s.total, 0),
  }
}

/** The first unfinished step from top to bottom: one topic, or the options of a "pick one" group. */
export function nextStep(roadmap: Staged, isDone: IsDone): string[] | null {
  for (const { topics, pickOne } of roadmap.stages) {
    const topic = topics.find((id) => !isDone(id))
    if (topic) return [topic]
    if (pickOne && !pickOne.some(isDone)) return pickOne
  }
  return null
}

/** Study time in hours. A "pick one" group counts as its average option. */
export function studyHours(stages: RoadmapStage[], hoursOf: (topicId: string) => number) {
  const sum = (ids: string[]) => ids.reduce((total, id) => total + hoursOf(id), 0)
  return Math.round(stages.reduce(
    (total, { topics, pickOne }) => total + sum(topics) + (pickOne ? sum(pickOne) / pickOne.length : 0), 0,
  ))
}
