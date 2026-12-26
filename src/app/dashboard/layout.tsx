import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/dashboard/Sidebar'

export const metadata = { title: 'Dashboard | Delta V', robots: { index: false } }

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth?next=/dashboard')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, onboarded')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile?.onboarded) {
    redirect('/onboarding?next=/dashboard')
  }

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col lg:flex-row">
      <Sidebar role={profile?.role} />
      <div className="flex-1 lg:ml-[240px] pt-16 lg:pt-0">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </div>
    </div>
  )
}
