'use client'

import React, { useState } from 'react'
import { Eye, CheckCircle2, XCircle, X } from 'lucide-react'
import { clsx } from 'clsx'
import { useToast } from '@/components/ui/Toast'
import { useAdminData } from '@/lib/data/useAdminData'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { errorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/dates'

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'rejected'

type Booking = {
  id: string
  college_name: string
  contact_name: string
  designation: string
  official_email: string
  whatsapp_number: string
  workshop_topic: string
  preferred_date: string
  alternate_date: string | null
  expected_students: string
  status: BookingStatus
  created_at: string
  additional_notes?: string
}

export default function WorkshopBookingsPage() {
  const { data: bookings, setData: setBookings, loading, error: loadError } = useAdminData<Booking>('bookings')
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all')
  
  const [viewBooking, setViewBooking] = useState<Booking | null>(null)
  
  const [confirmApproveId, setConfirmApproveId] = useState<string | null>(null)
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const { toast } = useToast()

  const filteredBookings = bookings.filter(b => filter === 'all' || b.status === filter)

  const reportSaved = (what: string, result: { emailSent?: boolean }) =>
    result.emailSent
      ? toast(`${what}. Email sent to the coordinator.`, 'success')
      : toast(`${what}, but the email was not sent. Please contact the coordinator yourself.`, 'error')

  const handleApprove = async (id: string) => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/admin/bookings/${id}/approve`, { method: 'PATCH' })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed to approve')
      
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'confirmed' } : b))
      reportSaved('Workshop confirmed', await res.json().catch(() => ({})))
      setConfirmApproveId(null)
    } catch (err) {
      toast(errorMessage(err, 'Error approving booking'), 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReject = async (id: string) => {
    if (!rejectReason.trim()) {
      toast('Please provide a reason for rejection.', 'error')
      return
    }
    
    setIsLoading(true)
    try {
      const res = await fetch(`/api/admin/bookings/${id}/reject`, { 
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason })
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed to reject')
      
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'rejected' } : b))
      reportSaved('Workshop rejected', await res.json().catch(() => ({})))
      setRejectId(null)
      setRejectReason('')
    } catch (err) {
      toast(errorMessage(err, 'Error rejecting booking'), 'error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-semibold text-3xl text-text-primary">Workshop Bookings</h1>
        <p className="font-body text-text-secondary mt-1">Manage institutional workshop requests</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {['all', 'pending', 'confirmed', 'completed', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab as BookingStatus | 'all')}
            aria-pressed={filter === tab}
            className={clsx(
              "px-4 py-2 text-sm font-medium rounded-full capitalize transition-colors",
              filter === tab 
                ? "bg-text-primary text-bg-primary" 
                : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-bg-secondary border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Workshop bookings table">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-bg-primary text-text-secondary">
              <tr>
                <th className="px-6 py-4 font-medium whitespace-nowrap">College</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Contact</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Topic</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Preferred Date</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Students</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Status</th>
                <th className="px-6 py-4 font-medium text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(loading || loadError) && (
                <tr>
                  <td colSpan={7} className={`px-6 py-8 text-center ${loadError ? 'text-red-500' : 'text-text-secondary'}`}>
                    {loadError ? `Could not load bookings: ${loadError}` : 'Loading…'}
                  </td>
                </tr>
              )}
              {loading || loadError ? null : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-text-secondary">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((row) => (
                  <tr key={row.id} className="hover:bg-bg-primary/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-text-primary">{row.college_name}</td>
                    <td className="px-6 py-4 text-text-body">
                      <div>{row.contact_name}</div>
                      <div className="text-xs text-text-secondary">{row.official_email}</div>
                    </td>
                    <td className="px-6 py-4 text-text-body">{row.workshop_topic}</td>
                    <td className="px-6 py-4 text-text-secondary">{formatDate(row.preferred_date)}</td>
                    <td className="px-6 py-4 text-text-body">{row.expected_students}</td>
                    <td className="px-6 py-4">
                      <Badge variant={row.status === 'confirmed' || row.status === 'completed' ? 'success' : row.status === 'rejected' ? 'destructive' : 'warning'}>
                        {row.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button 
                        onClick={() => setViewBooking(row)}
                        className="p-2 text-text-secondary hover:text-text-primary bg-bg-raised rounded transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {row.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => setConfirmApproveId(row.id)}
                            className="p-2 text-green-500 hover:text-white bg-green-500/10 hover:bg-green-500 rounded transition-colors"
                            title="Approve"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => setRejectId(row.id)}
                            className="p-2 text-red-500 hover:text-white bg-red-500/10 hover:bg-red-500 rounded transition-colors"
                            title="Reject"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Drawer */}
      {viewBooking && (
        <Modal label="Booking details" drawer onClose={() => setViewBooking(null)}>
            <div className="p-6 border-b border-border flex justify-between items-center bg-bg-primary sticky top-0 z-10">
              <h2 className="font-display font-semibold text-xl text-text-primary">Booking Details</h2>
              <button onClick={() => setViewBooking(null)} className="text-text-secondary hover:text-text-primary" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6 font-body text-sm">
              <div>
                <h3 className="text-text-secondary uppercase tracking-wider text-xs font-bold mb-2">Institution</h3>
                <p className="text-text-primary text-lg">{viewBooking.college_name}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-text-secondary uppercase tracking-wider text-xs font-bold mb-1">Contact Name</h3>
                  <p className="text-text-primary">{viewBooking.contact_name}</p>
                </div>
                <div>
                  <h3 className="text-text-secondary uppercase tracking-wider text-xs font-bold mb-1">Designation</h3>
                  <p className="text-text-primary">{viewBooking.designation}</p>
                </div>
                <div>
                  <h3 className="text-text-secondary uppercase tracking-wider text-xs font-bold mb-1">Email</h3>
                  <p className="text-text-primary">{viewBooking.official_email}</p>
                </div>
                <div>
                  <h3 className="text-text-secondary uppercase tracking-wider text-xs font-bold mb-1">Phone</h3>
                  <p className="text-text-primary">{viewBooking.whatsapp_number}</p>
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="text-text-secondary uppercase tracking-wider text-xs font-bold mb-2">Workshop Details</h3>
                <div className="space-y-4">
                  <div>
                    <span className="text-text-secondary mr-2">Topic:</span>
                    <span className="text-text-primary">{viewBooking.workshop_topic}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary mr-2">Preferred Date:</span>
                    <span className="text-text-primary">{formatDate(viewBooking.preferred_date)}</span>
                  </div>
                  {viewBooking.alternate_date && (
                    <div>
                      <span className="text-text-secondary mr-2">Alternate Date:</span>
                      <span className="text-text-primary">{formatDate(viewBooking.alternate_date)}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-text-secondary mr-2">Expected Students:</span>
                    <span className="text-text-primary">{viewBooking.expected_students}</span>
                  </div>
                  {viewBooking.additional_notes && (
                    <div>
                      <h4 className="text-text-secondary mt-2 mb-1">Notes:</h4>
                      <p className="text-text-body bg-bg-primary p-3 rounded border border-border">
                        {viewBooking.additional_notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
        </Modal>
      )}

      {/* Approve Confirm Dialog */}
      {confirmApproveId && (
        <Modal label="Confirm workshop" onClose={() => setConfirmApproveId(null)} dismissible={!isLoading} className="max-w-sm p-6">
            <h2 className="font-display font-semibold text-xl text-text-primary mb-2">Confirm Workshop</h2>
            <p className="font-body text-text-secondary text-sm mb-6">
              Are you sure you want to approve this workshop? This will immediately send a confirmation email to the coordinator.
            </p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setConfirmApproveId(null)}
                className="px-4 py-2 font-body text-sm font-medium text-text-primary hover:bg-bg-raised rounded-lg transition-colors"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleApprove(confirmApproveId)}
                className="px-4 py-2 font-body text-sm font-bold bg-orange text-on-orange rounded-lg hover:bg-orange-dark transition-colors disabled:opacity-50 flex items-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? 'Approving...' : 'Confirm Approval'}
              </button>
            </div>
        </Modal>
      )}

      {/* Reject Modal */}
      {rejectId && (
        <Modal label="Reject workshop" onClose={() => setRejectId(null)} dismissible={!isLoading} className="max-w-sm p-6">
            <h2 className="font-display font-semibold text-xl text-text-primary mb-2">Reject Workshop</h2>
            <p className="font-body text-text-secondary text-sm mb-4">
              Please provide a reason for rejecting this request. This will be included in the email sent to the coordinator.
            </p>
            <textarea
              aria-label="Reason for rejecting"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              className="w-full bg-bg-primary border border-border rounded-lg p-3 text-text-primary focus:outline-none focus:border-accent font-body text-sm mb-6"
              rows={3}
              placeholder="E.g., Dates not available, inadequate student count..."
            />
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setRejectId(null)}
                className="px-4 py-2 font-body text-sm font-medium text-text-primary hover:bg-bg-raised rounded-lg transition-colors"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleReject(rejectId)}
                className="px-4 py-2 font-body text-sm font-bold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
        </Modal>
      )}
    </div>
  )
}
