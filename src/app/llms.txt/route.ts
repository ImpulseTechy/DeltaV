import { PROJECTS, PROJECT_IDS } from '@/data/projects'
import { NOTES_IDS } from '@/lib/notes/notes'
import { ROADMAPS, roadmapsOf } from '@/lib/roadmaps/data'
import { INTERVIEW_PAGES, TOPIC_FIELDS, interviewPage } from '@/lib/roadmaps/topicPages'
import { LAB_URL, SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

/** A plain description of the site for AI assistants (https://llmstxt.org). */
export function GET() {
  const link = (title: string, path: string, about: string) => `- [${title}](${SITE_URL}${path}): ${about}`
  const roadmaps = (kind: 'job' | 'skill') =>
    roadmapsOf(kind).map((r) => link(`${r.title} roadmap`, `/roadmaps/${r.id}`, r.description)).join('\n')
  return new Response(`# Delta V

> Delta V helps ECE and EEE students in India learn practical engineering. It offers free step-by-step career roadmaps, topic notes, interview questions, a free virtual electrical lab, and hands-on workshops for colleges.

- Everything here is free: roadmaps, topics, projects, short notes, interview questions and templates. Anyone can see each roadmap's stages and read the topic pages, projects and notes. Following a roadmap, the night-before interview sheets and template downloads need a free account.
- Live online courses are upcoming. None is on sale until its page shows a batch and a price.
- Not connected with Emerson's DeltaV distributed control system.

## Start here

${link('All roadmaps', '/roadmaps', 'choose a job or a skill and see what to learn, in order')}
${link('Find your roadmap', '/find-your-roadmap', 'five questions for students who do not know which job they want')}
${link('All topics', '/topics', 'every topic, grouped by field')}
- [DeltaV Lab](${LAB_URL}/): free virtual electrical lab for motor control, switchgear, drives and PLC panels
${link('Night-before interview sheets', '/night-before', 'two pages for each job to read the evening before an interview')}
${link('Templates', '/templates', 'resume, project report and GitHub README templates')}
${link('Mentors', '/mentors', 'free 20-minute career calls with a working engineer for ECE and EEE students')}
${link('College workshops', '/workshops', 'hands-on workshops at engineering colleges, and how to book one')}
${link('Upcoming courses', '/courses', 'live online courses that are planned')}
${link('About', '/about', 'what Delta V is and what is free')}

## Roadmaps by job

${roadmaps('job')}

## Roadmaps by skill

${roadmaps('skill')}

## Projects

${PROJECT_IDS.map((id) => link(PROJECTS[id].title, `/projects/${id}`, PROJECTS[id].summary)).join('\n')}

## Short notes (also as PDF)

${NOTES_IDS.map((id) => link(`${ROADMAPS[id].title} notes`, `/notes/${id}`, 'key facts and formulas from every topic of the roadmap')).join('\n')}

## Interview questions

${Object.keys(INTERVIEW_PAGES).map((slug) => {
    const { name, count } = interviewPage(slug)!
    return link(`${name} interview questions`, `/interview-questions/${slug}`, `${count} questions with answers`)
  }).join('\n')}

${TOPIC_FIELDS.map(({ name, topics }) => `## Topics: ${name}\n\n${topics.map((t) => link(t.title, `/topics/${t.id}`, t.description)).join('\n')}`).join('\n\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
