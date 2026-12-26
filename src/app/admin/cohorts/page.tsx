'use client'

import Link from 'next/link'
import AdminTable, { AdminHeading } from '@/components/admin/AdminTable'
import { useAdminData } from '@/lib/data/useAdminData'
import type { AdminCohort, AdminCourse } from '@/lib/data/admin'
import { formatDate } from '@/lib/dates'

const STATUS = { enrolling: 'Enrolling', active: 'Active (closed)', completed: 'Completed' }

export default function CohortsPage() {
  const { data: courses, loading, error } = useAdminData<AdminCourse>('courses')
  const rows = courses
    .flatMap((course) => course.cohorts.map((cohort) => ({ ...cohort, course: course.title })))
    .sort((a, b) => b.start_date.localeCompare(a.start_date))

  return (
    <div className="space-y-6">
      <AdminHeading title="Cohorts">
        Every batch, newest first. Open one to add class links, recordings and materials. New batches are added under{' '}
        <Link href="/admin/courses" className="text-accent underline">Courses</Link>.
      </AdminHeading>
      <AdminTable<AdminCohort & { course: string }>
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        empty="No batches yet."
        columns={[
          { header: 'Course', cell: (r) => <><span className="block text-text-primary">{r.course}</span><span className="font-mono text-xs text-text-secondary">{r.id}</span></> },
          { header: 'Dates', cell: (r) => `${formatDate(r.start_date)} – ${formatDate(r.end_date)}` },
          { header: 'Students', cell: (r) => `${r.enrolled}${r.seats ? ` / ${r.seats}` : ''}` },
          { header: 'Status', cell: (r) => STATUS[r.status] },
          { header: 'Classroom', cell: (r) => <Link href={`/admin/cohorts/${encodeURIComponent(r.id)}`} className="text-accent hover:underline whitespace-nowrap">Manage →</Link> },
        ]}
      />
    </div>
  )
}
