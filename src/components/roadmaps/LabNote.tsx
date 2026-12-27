import { FlaskConical } from 'lucide-react'
import { LAB_URL } from '@/lib/site'

/** For students who cannot buy a motor, contactor or PLC: the same work in the browser. */
export default function LabNote({ exercises }: { exercises: number }) {
  return (
    <p className="mt-5 flex items-start gap-3 font-body text-[15px] leading-relaxed text-text-body">
      <FlaskConical aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
      <span>
        No motor, contactor or PLC? <a href={LAB_URL} target="_blank" rel="noopener noreferrer" className="text-accent underline">Practise in DeltaV Lab</a>. {exercises} free exercises match this roadmap. The motor exercises open without signing in; the others ask for a free Google sign-in.
      </span>
    </p>
  )
}
