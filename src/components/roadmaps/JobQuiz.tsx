'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import RoadmapArt from '@/components/art/RoadmapArt'
import { QUIZ, quizResult } from '@/lib/roadmaps/quiz'

/** One question at a time, then two jobs to look at. Nothing is saved or sent. */
export default function JobQuiz({ jobs }: { jobs: Record<string, { title: string; summary: string }> }) {
  const [answers, setAnswers] = useState<number[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const step = answers.length
  // Screen readers and the keyboard follow to the new question.
  useEffect(() => { if (step > 0) heading.current?.focus() }, [step])

  const back = <button type="button" onClick={() => setAnswers(answers.slice(0, -1))} className="py-2 font-body text-[15px] text-text-secondary underline hover:text-text-primary">Back</button>

  if (step < QUIZ.length) {
    const { question, choices } = QUIZ[step]
    return (
      <div className="mt-8">
        <p className="font-body text-sm text-text-secondary">Question {step + 1} of {QUIZ.length}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 font-display text-2xl font-semibold text-text-primary outline-none">{question}</h2>
        <ul className="mt-5 space-y-3">
          {choices.map(({ text }, i) => (
            <li key={text}>
              <button type="button" onClick={() => setAnswers([...answers, i])} className="w-full rounded-xl border border-border bg-bg-secondary px-5 py-4 text-left font-body text-base text-text-primary transition hover:border-accent">{text}</button>
            </li>
          ))}
        </ul>
        {step > 0 && <p className="mt-4">{back}</p>}
      </div>
    )
  }

  return (
    <div className="mt-8">
      <h2 ref={heading} tabIndex={-1} className="font-display text-2xl font-semibold text-text-primary outline-none">Look at these two first</h2>
      <ul className="mt-5 space-y-3">
        {quizResult(answers).map(({ id, because }) => (
          <li key={id}>
            <Link href={`/roadmaps/${id}`} className="group flex items-start gap-4 rounded-xl border border-border bg-bg-secondary p-4 transition hover:border-accent">
              <RoadmapArt id={id} className="w-20 sm:w-28" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-semibold text-text-primary">{jobs[id].title}</span>
                <span className="mt-0.5 block font-body text-[15px] leading-relaxed text-text-body">{jobs[id].summary}</span>
                <span className="mt-2 block font-body text-sm leading-relaxed text-text-secondary">You chose: {because.slice(0, 3).join('; ')}.</span>
              </span>
              <ChevronRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-text-faint" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 font-body text-[15px] leading-relaxed text-text-body">
        This is a first idea, not a decision. Open “Know the job first” on both pages and do the first topic of each. You will soon feel which one fits.
      </p>
      <p className="mt-3 flex gap-6">
        {back}
        <button type="button" onClick={() => setAnswers([])} className="py-2 font-body text-[15px] text-text-secondary underline hover:text-text-primary">Start again</button>
      </p>
    </div>
  )
}
