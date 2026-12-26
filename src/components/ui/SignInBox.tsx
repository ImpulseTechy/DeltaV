import Button from '@/components/ui/Button'

/** Shown in place of something that is free but needs an account. */
export default function SignInBox({ next, title, children }: { next: string; title: string; children: React.ReactNode }) {
  return (
    <div className="mt-8 rounded-xl border border-border bg-bg-secondary p-6">
      <h2 className="font-display text-xl font-semibold text-text-primary">{title}</h2>
      <div className="mt-3 font-body text-[15px] leading-relaxed text-text-body">{children}</div>
      <Button href={`/auth?next=${encodeURIComponent(next)}`} size="lg" className="mt-5">Sign in free</Button>
    </div>
  )
}
