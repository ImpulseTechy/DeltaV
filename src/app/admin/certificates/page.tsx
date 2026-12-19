'use client'

import React, { useState } from 'react'
import { Download, Ban, Plus, X } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { useAdminData } from '@/lib/data/useAdminData'
import { errorMessage } from '@/lib/errors'

type Certificate = {
  id: string
  student_name: string
  course_name: string
  issue_date: string
  cert_id: string
  revoked: boolean
}

export default function CertificatesManagerPage() {
  const { data: certificates, setData: setCertificates, loading, error: loadError, reload } = useAdminData<Certificate>('certificates')
  const { data: eligibleEnrollments, reload: reloadEligible } = useAdminData<{ id: string; label: string }>('eligible-enrollments')
  const [showIssueModal, setShowIssueModal] = useState(false)
  const [revokeId, setRevokeId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedEnrollment, setSelectedEnrollment] = useState('')
  
  const { toast } = useToast()

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEnrollment) return
    
    setIsLoading(true)
    try {
      const res = await fetch('/api/admin/certificates/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enrollmentId: selectedEnrollment })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to issue certificate')

      reload()
      reloadEligible()
      toast(`Certificate ${data.certificate.cert_id} issued successfully`, 'success')
      setShowIssueModal(false)
      setSelectedEnrollment('')
    } catch (err) {
      toast(errorMessage(err, 'Error issuing certificate'), 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRevoke = async (id: string) => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/admin/certificates/${id}/revoke`, { method: 'PATCH' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to revoke certificate')
      setCertificates(prev => prev.map(c => c.id === id ? { ...c, revoked: true } : c))
      toast('Certificate revoked successfully', 'success')
      setRevokeId(null)
    } catch (err) {
      toast(errorMessage(err, 'Error revoking certificate'), 'error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-heading font-semibold text-3xl text-white">Certificate Manager</h1>
          <p className="font-body text-[#A1A1AA] mt-1">Issue and manage student credentials</p>
        </div>
        <button 
          onClick={() => setShowIssueModal(true)}
          className="bg-brand-primary text-white px-4 py-2 rounded-lg font-body text-sm font-bold flex items-center gap-2 hover:bg-[#E66000] transition-colors"
        >
          <Plus className="w-4 h-4" /> Issue Certificate
        </button>
      </div>

      <div className="bg-[#1A1A1A] border border-[#3F3F46] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body text-sm">
            <thead className="bg-[#121212] text-[#A1A1AA]">
              <tr>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Student</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Course</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Issued Date</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Cert ID</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Status</th>
                <th className="px-6 py-4 font-medium text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3F3F46]">
              {(loading || loadError) && (
                <tr>
                  <td colSpan={6} className={`px-6 py-8 text-center ${loadError ? 'text-red-500' : 'text-[#A1A1AA]'}`}>
                    {loadError ? `Could not load certificates: ${loadError}` : 'Loading…'}
                  </td>
                </tr>
              )}
              {!loading && !loadError && certificates.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-[#A1A1AA]">No certificates issued yet.</td></tr>
              )}
              {certificates.map((row) => (
                <tr key={row.id} className="hover:bg-[#121212]/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-white">{row.student_name}</td>
                  <td className="px-6 py-4 text-[#D4D4D8]">{row.course_name}</td>
                  <td className="px-6 py-4 text-[#A1A1AA]">{new Date(row.issue_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-white font-mono text-xs tracking-wider">{row.cert_id}</td>
                  <td className="px-6 py-4">
                    <Badge variant={row.revoked ? 'destructive' : 'success'}>
                      {row.revoked ? 'REVOKED' : 'VALID'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    {!row.revoked && (
                      <a
                        href={`/api/certificates/${encodeURIComponent(row.cert_id)}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block p-2 text-[#A1A1AA] hover:text-white bg-[#27272A] hover:bg-[#3F3F46] rounded transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                    {!row.revoked && (
                      <button 
                        onClick={() => setRevokeId(row.id)}
                        className="p-2 text-red-500 hover:text-white bg-red-500/10 hover:bg-red-600 rounded transition-colors"
                        title="Revoke Certificate"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Issue Certificate Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-[#1A1A1A] border border-[#3F3F46] rounded-xl w-full max-w-md animate-in zoom-in-95">
            <div className="p-6 border-b border-[#3F3F46] flex justify-between items-center">
              <h3 className="font-heading font-semibold text-xl text-white">Issue Certificate</h3>
              <button onClick={() => setShowIssueModal(false)} className="text-[#A1A1AA] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleIssueCertificate} className="p-6">
              <div className="mb-6">
                <label className="block text-[#A1A1AA] mb-2 font-body text-sm">Select Student Enrollment</label>
                <select 
                  required
                  value={selectedEnrollment}
                  onChange={e => setSelectedEnrollment(e.target.value)}
                  className="w-full bg-[#121212] border border-[#3F3F46] rounded-lg p-3 text-white focus:outline-none focus:border-brand-primary font-body text-sm"
                >
                  <option value="">-- Choose an enrollment --</option>
                  {eligibleEnrollments.map((e) => (
                    <option key={e.id} value={e.id}>{e.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowIssueModal(false)}
                  className="px-4 py-2 font-body text-sm font-medium text-white hover:bg-[#27272A] rounded-lg transition-colors"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 font-body text-sm font-bold bg-brand-primary text-white rounded-lg hover:bg-[#E66000] transition-colors disabled:opacity-50"
                  disabled={isLoading || !selectedEnrollment}
                >
                  {isLoading ? 'Issuing...' : 'Confirm Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revoke Confirm Dialog */}
      {revokeId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-[#1A1A1A] border border-[#3F3F46] rounded-xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="font-heading font-semibold text-xl text-white mb-2">Revoke Certificate</h3>
            <p className="font-body text-[#A1A1AA] text-sm mb-6">
              Are you sure you want to revoke this certificate? This action cannot be undone and will invalidate the credential publicly.
            </p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setRevokeId(null)}
                className="px-4 py-2 font-body text-sm font-medium text-white hover:bg-[#27272A] rounded-lg transition-colors"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleRevoke(revokeId)}
                className="px-4 py-2 font-body text-sm font-bold bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                disabled={isLoading}
              >
                {isLoading ? 'Revoking...' : 'Confirm Revoke'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
