'use client'

import React, { useState } from 'react'
import { Download } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatDateTime } from '@/lib/dates'
import { useToast } from '@/components/ui/Toast'
import { useAdminData } from '@/lib/data/useAdminData'

type Payment = {
  id: string
  student_name: string
  course_name: string
  razorpay_order_id: string
  amount: number
  status: 'created' | 'captured' | 'failed' | 'refunded'
  created_at: string
}

const STAMP: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }

export default function PaymentsManagerPage() {
  const { data: payments, loading, error: loadError } = useAdminData<Payment>('payments')
  const [filter, setFilter] = useState<'all' | 'captured' | 'failed' | 'refunded'>('all')
  const { toast } = useToast()

  const filteredPayments = payments.filter(p => filter === 'all' || p.status === filter)

  const handleExportCsv = () => {
    if (filteredPayments.length === 0) {
      toast('No data to export', 'error')
      return
    }

    const headers = ['Student Name', 'Course', 'Order ID', 'Amount (INR)', 'Status', 'Date']
    const csvContent = [
      headers.join(','),
      ...filteredPayments.map(p => [
        `"${p.student_name}"`,
        `"${p.course_name}"`,
        `"${p.razorpay_order_id}"`,
        p.amount,
        p.status,
        `"${formatDateTime(p.created_at, STAMP)}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `payments_export_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast('CSV downloaded successfully', 'success')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display font-semibold text-3xl text-text-primary">Payment Logs</h1>
          <p className="font-body text-text-secondary mt-1">View and export transaction history</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select 
            aria-label="Filter by status"
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="bg-bg-secondary border border-border text-text-primary text-sm rounded-lg focus:ring-accent focus:border-accent p-2.5 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="captured">Captured (Success)</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <button 
            onClick={handleExportCsv}
            className="bg-bg-raised text-text-primary px-4 py-2.5 rounded-lg font-body text-sm font-bold flex items-center gap-2 hover:bg-border transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-bg-secondary border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Payments table">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-bg-primary text-text-secondary">
              <tr>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Student</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Course</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Order ID</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Amount</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Status</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(loading || loadError) && (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center ${loadError ? 'text-red-500' : 'text-text-secondary'}`}>
                    {loadError ? `Could not load payments: ${loadError}` : 'Loading…'}
                  </td>
                </tr>
              )}
              {loading || loadError ? null : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-text-secondary">
                    No payments found matching the filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((row) => (
                  <tr key={row.id} className="hover:bg-bg-primary/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-text-primary">{row.student_name}</td>
                    <td className="px-6 py-4 text-text-body">{row.course_name}</td>
                    <td className="px-6 py-4 text-text-secondary font-mono text-xs">{row.razorpay_order_id}</td>
                    <td className="px-6 py-4 text-text-primary font-medium">₹{row.amount.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4">
                      <Badge variant={row.status === 'captured' ? 'success' : row.status === 'failed' ? 'destructive' : 'warning'}>
                        {row.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-text-secondary">{formatDateTime(row.created_at, STAMP)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
