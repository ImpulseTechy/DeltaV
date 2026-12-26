import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/admin/AdminSidebar'

export const metadata = { title: 'Admin | Delta V', robots: { index: false } }

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // src/proxy.ts also guards /admin. Pages that load data must still check for themselves.
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth?next=/admin')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col lg:flex-row">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen overflow-x-hidden">
        <div className="flex-1 p-4 lg:p-8">
          {children}
        </div>
      </div>
    </div>
  )
}
