'use client'

import AdminTable, { AdminHeading } from '@/components/admin/AdminTable'
import { useAdminData } from '@/lib/data/useAdminData'
import type { AdminWaitlistEntry } from '@/lib/data/admin'
import { formatDate } from '@/lib/dates'

export default function WaitlistPage() {
  const { data: rows, loading, error } = useAdminData<AdminWaitlistEntry>('waitlist')
  return (
    <div className="space-y-6">
      <AdminHeading title="Course Waitlist">
        People who asked to be told when a course opens. Emails are not sent automatically: write to them when you open a batch.
      </AdminHeading>
      <AdminTable
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        empty="Nobody is waiting yet."
        columns={[
          { header: 'Email', cell: (r) => <span className="text-text-primary">{r.email}</span> },
          { header: 'Course', cell: (r) => r.course_id },
          { header: 'Joined', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.created_at)}</span> },
        ]}
      />
    </div>
  )
}
