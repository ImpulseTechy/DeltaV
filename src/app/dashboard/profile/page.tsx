import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileForm from '@/components/dashboard/ProfileForm'

export const metadata = {
  title: 'Profile | Delta V',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth?next=/dashboard/profile')

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, full_name, phone, college, year, branch')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="font-display font-semibold text-text-primary text-3xl sm:text-4xl tracking-wide mb-2">Profile</h1>
        <p className="font-body text-text-secondary text-[15px]">Signed in as {user.email}</p>
      </div>
      <ProfileForm
        userId={user.id}
        initial={{
          name: profile?.full_name || profile?.name || '',
          phone: profile?.phone ?? '',
          college: profile?.college ?? '',
          year: profile?.year ?? '',
          branch: profile?.branch ?? '',
        }}
      />
    </div>
  )
}
