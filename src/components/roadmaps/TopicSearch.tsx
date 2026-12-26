'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Search } from 'lucide-react'

type Field = { name: string; topics: { id: string; title: string; description: string }[] }

/** "opamp", "op-amp" and "Op-Amp" are the same search. */
const plain = (text: string) => text.toLowerCase().replaceAll('-', '')

/** Every topic, folded by field, with a search box. */
export default function TopicSearch({ fields }: { fields: Field[] }) {
  const [query, setQuery] = useState('')
  const words = plain(query).split(/\s+/).filter(Boolean)
  const inTitle = ({ title }: { title: string }) => words.every((word) => plain(title).includes(word))
  const found = fields
    .map(({ name, topics }) => ({
      name,
      topics: topics.filter(({ id, title, description }) => {
        const text = plain(`${id} ${title} ${description} ${name}`)
        return words.every((word) => text.includes(word))
      }).sort((a, b) => Number(inTitle(b)) - Number(inTitle(a))),
    }))
    .filter(({ topics }) => topics.length > 0)
    // Topics named after the search come first. Without a search the order stays as it is.
    .sort((a, b) => b.topics.filter(inTitle).length * Number(words.length > 0) - a.topics.filter(inTitle).length * Number(words.length > 0))
  const count = found.reduce((sum, { topics }) => sum + topics.length, 0)

  return (
    <>
      <div className="relative mt-8">
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" />
        <input
          type="search"
          aria-label="Search topics"
          placeholder="Search a topic, like PLC or op-amp"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg-secondary py-3.5 pl-12 pr-4 font-body text-base text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
        />
      </div>
      <p role="status" className="mt-3 min-h-5 font-body text-sm text-text-secondary">
        {words.length > 0 && (count > 0 ? `${count} ${count === 1 ? 'topic' : 'topics'} found` : 'No topic found. Try a shorter word.')}
      </p>

      <div className="mt-3 space-y-3">
        {found.map(({ name, topics }) => (
          // A new key when a search starts or ends, so every field opens for it and folds again after it.
          <details key={`${name}-${words.length > 0}`} open={words.length > 0} className="group rounded-xl border border-border bg-bg-secondary">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span>
                <h2 className="inline font-display text-lg font-semibold text-text-primary">{name}</h2>
                <span className="ml-3 font-body text-sm text-text-secondary">{topics.length} {topics.length === 1 ? 'topic' : 'topics'}</span>
              </span>
              <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-text-faint transition-transform group-open:rotate-180" />
            </summary>
            <ul className="grid gap-x-8 gap-y-5 px-5 pb-6 pt-1 sm:grid-cols-2">
              {topics.map(({ id, title, description }) => (
                <li key={id}>
                  <Link href={`/topics/${id}`} prefetch={false} className="group/topic block">
                    <span className="font-body text-[15px] font-semibold text-text-primary transition-colors group-hover/topic:text-accent">{title}</span>
                    <span className="mt-0.5 block font-body text-sm leading-relaxed text-text-secondary">{description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </>
  )
}
