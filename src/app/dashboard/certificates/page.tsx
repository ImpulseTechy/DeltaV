import type React from 'react'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Download, CheckCircle2 } from 'lucide-react'
import { titleFromSlug } from '@/lib/data/enrollments'
import { formatDate } from '@/lib/dates'

export const metadata = {
  title: 'My Certificates | Delta V',
}

export default async function CertificatesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data } = user
    ? await supabase
        .from('certificates')
        .select('id, cert_id, issue_date, cohort_id, revoked, cohorts ( course_id, courses ( title ) )')
        .eq('user_id', user.id)
        .eq('revoked', false)
        .order('issue_date', { ascending: false })
    : { data: [] }
  type StudentCertificate = {
    id: string
    cert_id: string
    issue_date: string
    cohort_id: string
    cohorts: { course_id: string; courses: { title: string } | null } | null
  }
  const certificates = (data ?? []) as unknown as StudentCertificate[]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-semibold text-text-primary text-3xl sm:text-4xl tracking-wide mb-2">
          My Certificates
        </h1>
        <p className="font-body text-text-secondary text-[15px]">
          View and download your earned certificates.
        </p>
      </div>

      {!certificates || certificates.length === 0 ? (
        <div className="bg-bg-secondary border border-border rounded-lg p-10 text-center flex flex-col items-center">
          <AwardIcon className="w-12 h-12 text-border mb-4" />
          <p className="font-body text-text-primary text-lg mb-2">No certificates yet</p>
          <p className="font-body text-text-secondary max-w-md mx-auto">
            Complete a course or workshop to earn your first Delta V certificate.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.map((cert) => {
            const courseId = cert.cohorts?.course_id
            const courseName = cert.cohorts?.courses?.title || titleFromSlug(courseId)
            
            return (
              <div key={cert.id} className="bg-bg-secondary border border-border rounded-lg p-6 relative flex flex-col">
                <div className="absolute top-6 right-6 opacity-10 text-accent font-bold text-4xl">Δ</div>
                
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-accent text-lg font-bold">Δ</span>
                  <span className="font-mono text-[11px] text-accent tracking-widest uppercase">Certificate of Completion</span>
                </div>
                
                <h2 className="font-display font-semibold text-text-primary text-xl sm:text-2xl mb-1 pr-12 line-clamp-2">
                  {courseName}
                </h2>
                
                <p className="font-body text-text-secondary text-[13px] mb-6">
                  Issued on {formatDate(cert.issue_date, { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                
                <div className="font-mono text-[11px] text-text-muted tracking-wider mb-6">
                  ID: {cert.cert_id}
                </div>
                
                <div className="mt-auto flex flex-col sm:flex-row gap-3 pt-6 border-t border-border">
                  <a
                    href={`/api/certificates/${encodeURIComponent(cert.cert_id)}/pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 font-body font-medium transition-colors bg-transparent border border-border text-text-primary hover:bg-bg-tertiary text-sm py-2 px-4 rounded-md"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>
                  <Link 
                    href={`/verify/${cert.cert_id}`}
                    className="flex-1 flex items-center justify-center gap-2 font-body font-medium transition-colors bg-orange hover:bg-orange-light text-on-orange text-sm py-2 px-4 rounded-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Verify →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function AwardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  )
}
