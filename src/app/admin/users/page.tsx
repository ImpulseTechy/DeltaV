'use client'

import { useState } from 'react'
import AdminTable, { AdminHeading } from '@/components/admin/AdminTable'
import { useAdminData } from '@/lib/data/useAdminData'
import type { AdminUser } from '@/lib/data/admin'
import { formatDate } from '@/lib/dates'

export default function UsersPage() {
  const { data: users, loading, error } = useAdminData<AdminUser>('users')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const rows = users.filter((u) => !q || `${u.name} ${u.email} ${u.college}`.toLowerCase().includes(q))

  return (
    <div className="space-y-6">
      <AdminHeading title="Users">Everyone with an account, newest first (up to 1,000).</AdminHeading>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search users"
        placeholder="Search name, email or college"
        className="w-full max-w-sm bg-bg-primary border border-border rounded p-2.5 text-text-primary text-sm font-body outline-none focus:border-accent"
      />
      <AdminTable
        rows={rows}
        rowKey={(u) => u.id}
        loading={loading}
        error={error}
        empty={q ? 'No users match your search.' : 'No users yet.'}
        columns={[
          { header: 'Name', cell: (u) => <span className="text-text-primary">{u.name || 'Not set'}</span> },
          { header: 'Email', cell: (u) => u.email },
          { header: 'College', cell: (u) => [u.college, u.branch, u.year].filter(Boolean).join(', ') || 'Not set' },
          { header: 'Courses', cell: (u) => u.enrollments },
          { header: 'Role', cell: (u) => (u.role === 'admin' ? <span className="text-accent font-medium">Admin</span> : 'Student') },
          { header: 'Joined', cell: (u) => <span className="whitespace-nowrap">{formatDate(u.created_at)}</span> },
        ]}
      />
    </div>
  )
}
