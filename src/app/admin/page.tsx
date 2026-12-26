import { adminOverview } from '@/lib/data/admin'
import { requireAdminPage } from '@/lib/auth/requireAdmin'
import { formatDate } from '@/lib/dates'
import Link from 'next/link'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import Badge from '@/components/ui/Badge'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Overview | Admin | Delta V',
}

export default async function AdminOverviewPage() {
  await requireAdminPage()
  const { metrics, recentEnrollments } = await adminOverview()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-semibold text-3xl text-text-primary">Overview</h1>
        <p className="font-body text-text-secondary mt-1">Delta V Platform Analytics</p>
      </div>

      {metrics.pendingWorkshops > 0 && (
        <div className="bg-yellow-500/10 border-l-4 border-yellow-500 p-4 rounded-r-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <p className="font-body text-yellow-500/90 text-sm">
              You have <strong>{metrics.pendingWorkshops}</strong> pending workshop booking request(s) awaiting review.
            </p>
          </div>
          <Link 
            href="/admin/workshop-bookings" 
            className="flex items-center gap-1 text-yellow-500 text-sm font-medium hover:text-yellow-400 transition-colors"
          >
            Review Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          label="Total Enrollments" 
          value={metrics.totalEnrollments.toString()} 
        />
        <MetricCard 
          label="Revenue This Month" 
          value={`₹${metrics.revenueThisMonth.toLocaleString('en-IN')}`} 
        />
        <MetricCard 
          label="Pending Workshops" 
          value={metrics.pendingWorkshops.toString()} 
        />
        <MetricCard 
          label="Active Cohorts" 
          value={metrics.activeCohorts.toString()} 
        />
      </div>

      {/* Recent Enrollments Table */}
      <div className="bg-bg-secondary border border-border rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-border">
          <h2 className="font-display font-semibold text-xl text-text-primary">Recent Enrollments</h2>
        </div>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Recent enrollments table">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-bg-primary text-text-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">Student Name</th>
                <th className="px-6 py-4 font-medium">Course</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentEnrollments.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-text-secondary">No enrollments yet.</td></tr>
              )}
              {recentEnrollments.map((row) => (
                <tr key={row.id} className="hover:bg-bg-primary/50 transition-colors">
                  <td className="px-6 py-4 text-text-primary">{row.student}</td>
                  <td className="px-6 py-4 text-text-body">{row.course}</td>
                  <td className="px-6 py-4 text-text-body">₹{row.amount.toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4 text-text-secondary">{formatDate(row.date)}</td>
                  <td className="px-6 py-4">
                    <Badge variant={row.status === 'active' ? 'success' : 'default'}>
                      {row.status.toUpperCase()}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-bg-secondary border border-border rounded-lg p-5 flex flex-col justify-center">
      <div className="font-display font-semibold text-[2.5rem] leading-none text-text-primary tracking-wide">
        {value}
      </div>
      <div className="font-body text-[13px] text-text-secondary mt-2 font-medium uppercase tracking-wider">
        {label}
      </div>
    </div>
  )
}
