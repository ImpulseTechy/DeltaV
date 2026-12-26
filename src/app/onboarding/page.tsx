import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import WelcomeForm from '@/components/onboarding/WelcomeForm'
import { createClient } from '@/lib/supabase/server'
import { BRANCHES } from '@/lib/profile'
import { BRANCH_COOKIE } from '@/lib/roadmaps/branch'
import { YEAR_TIPS, picksFor } from '@/lib/roadmaps/picks'

type Props = { searchParams: Promise<{ next?: string | string[] }> }

export default async function OnboardingPage({ searchParams }: Props) {
  const { next: asked } = await searchParams
  const next = typeof asked === 'string' ? asked : undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth${next ? `?next=${encodeURIComponent(next)}` : ''}`)
  const { data: profile } = await supabase.from('profiles').select('year, branch').eq('id', user.id).maybeSingle()

  // The ECE or EEE button they may have used before signing in.
  const used = (await cookies()).get(BRANCH_COOKIE)?.value.toUpperCase() ?? ''
  return (
    <WelcomeForm
      userId={user.id}
      next={next}
      initial={{ year: profile?.year ?? '', branch: profile?.branch || (BRANCHES.includes(used) ? used : '') }}
      picks={Object.fromEntries(BRANCHES.map((branch) => [branch, picksFor(branch)]))}
      tips={YEAR_TIPS}
    />
  )
}
