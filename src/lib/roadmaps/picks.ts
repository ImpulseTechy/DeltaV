import { getSkill } from '@/data/skills/registry'
import { chosenBranch, type BranchChoice } from '@/lib/roadmaps/branch'
import { roadmapsOf } from '@/lib/roadmaps/data'

/** Beginner topics that open the way into each branch's roadmaps. */
const FIRST_SKILLS: Record<BranchChoice, string[]> = {
  ece: ['digital-electronics', 'c-programming', 'microcontrollers'],
  eee: ['basic-electrical-engineering', 'industrial-sensors', 'plc-programming'],
  all: ['basic-electrical-engineering', 'digital-electronics', 'c-programming'],
}

/** What to do with a roadmap in each year of a four-year degree. */
export const YEAR_TIPS: Record<string, string> = {
  '1st Year': 'You have time. Learn the basics and look at two roadmaps before you choose one.',
  '2nd Year': 'Choose one roadmap now, and build one small project this year.',
  '3rd Year': 'Stay on one roadmap, and finish one good project before placements start.',
  '4th Year': 'Go deep in one roadmap, finish its best project, and practise the interview questions.',
  Graduated: 'Follow one job roadmap, put one project on your resume, and apply while you learn.',
}
YEAR_TIPS['Final Year'] = YEAR_TIPS['4th Year'] // An option in older profiles.

type Pick = { id: string; title: string }
export type Picks = { jobs: Pick[]; skills: Pick[] }

/** The jobs and first skills to suggest for a branch from the student's profile. */
export function picksFor(profileBranch: string): Picks {
  const branch = chosenBranch(profileBranch)
  const jobs = roadmapsOf('job').filter((r) => branch === 'all' || r.bestFor.includes(branch))
  return {
    jobs: jobs.map(({ id, title }) => ({ id, title })),
    skills: FIRST_SKILLS[branch].map((id) => ({ id, title: getSkill(id)!.title })),
  }
}
