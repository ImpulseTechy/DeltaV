import type { BaseResource, SkillResources } from '@/types/skills'

const linked = <T extends BaseResource>(items?: T[]) => (items ?? []).filter((r) => /^https?:\/\//.test(r.url ?? ''))

/**
 * The resources worth showing for a topic. Videos, books, documentation, articles and simulations
 * are only useful with a real link, so entries still pointing at "#" stay hidden until one is added.
 */
export function usableResources(resources?: SkillResources) {
  return {
    videos: linked(resources?.videos),
    books: linked(resources?.books),
    documentation: linked(resources?.documentation),
    blogs: linked(resources?.blogs),
    simulations: linked(resources?.simulations),
    exercises: resources?.exercises ?? [],
    projects: resources?.projects ?? [],
    interviewQuestions: resources?.interviewQuestions ?? [],
  }
}
