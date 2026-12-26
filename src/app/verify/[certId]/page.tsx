import { CONTACT_EMAIL } from '@/lib/site'
import { getCertificateByCertId } from '@/lib/certificates/lookup'
import { formatDate } from '@/lib/dates'
import { ShieldCheck, ShieldX } from 'lucide-react'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ certId: string }>
}

export async function generateMetadata({ params }: Props) {
  const { certId } = await params
  return {
    title: `Verify Certificate ${certId} | Delta V`,
    description: 'Verify the authenticity of a Delta V certificate of completion.',
    // The page shows a student's name, so keep it out of search results.
    robots: { index: false },
  }
}

export default async function VerifyCertificatePage({ params }: Props) {
  const { certId } = await params
  const certificate = await getCertificateByCertId(certId)

  // State 3: Not Found
  if (!certificate) {
    return (
      <div className="max-w-[520px] mx-auto py-20 px-4 text-center">
        <ShieldX className="w-14 h-14 text-text-muted mx-auto mb-6" />
        <h1 className="font-display font-semibold text-[2rem] text-text-primary mb-3">Certificate Not Found</h1>
        <p className="font-body text-text-secondary mb-8 leading-relaxed">
          No certificate exists with this ID. Please check the ID and try again.
        </p>
        <a 
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-flex items-center justify-center font-body text-sm font-medium text-text-secondary hover:text-text-primary border border-border rounded-lg px-6 py-3 hover:bg-bg-secondary transition-colors"
        >
          Contact Delta V
        </a>
      </div>
    )
  }

  // State 2: Revoked
  if (certificate.revoked) {
    return (
      <div className="max-w-[520px] mx-auto py-20 px-4 text-center">
        <ShieldX className="w-14 h-14 text-red-500 mx-auto mb-6" />
        <h1 className="font-display font-semibold text-[2rem] text-red-500 mb-3">Certificate Revoked</h1>
        <p className="font-body text-text-secondary leading-relaxed">
          This certificate has been revoked. It is no longer valid.
        </p>
      </div>
    )
  }

  // State 1: Valid
  const startDate = formatDate(certificate.startDate, { day: 'numeric', month: 'short' })
  const endDate = formatDate(certificate.endDate)

  return (
    <div className="max-w-[520px] mx-auto py-20 px-4 text-center">
      <ShieldCheck className="w-14 h-14 text-green-500 mx-auto mb-6" />
      <h1 className="font-display font-semibold text-[2rem] text-green-500 mb-8 tracking-wide">
        Certificate Verified
      </h1>

      <div className="bg-bg-secondary border border-border rounded-xl p-8 text-left space-y-4 mb-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-4">
          <span className="font-body text-sm text-text-secondary mb-1 sm:mb-0">Student Name</span>
          <span className="font-body font-medium text-text-primary text-right">{certificate.studentName}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-4">
          <span className="font-body text-sm text-text-secondary mb-1 sm:mb-0">Course Completed</span>
          <span className="font-body text-text-primary text-right">{certificate.courseTitle}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-4">
          <span className="font-body text-sm text-text-secondary mb-1 sm:mb-0">Cohort</span>
          <span className="font-body text-text-secondary text-right">{startDate} – {endDate}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-4">
          <span className="font-body text-sm text-text-secondary mb-1 sm:mb-0">Issued by</span>
          <span className="font-body text-text-secondary text-right">Delta V</span>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-4">
          <span className="font-body text-sm text-text-secondary mb-1 sm:mb-0">Certificate ID</span>
          <span className="font-mono text-accent text-right tracking-wider">{certificate.cert_id}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between pt-2">
          <span className="font-body text-sm text-text-secondary mb-1 sm:mb-0">Issued on</span>
          <span className="font-body text-text-secondary text-right">
            {formatDate(certificate.issue_date, { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      <p className="font-body text-xs text-text-muted">
        This certificate was issued by Delta V, an Orbital Research Lab brand.
      </p>
    </div>
  )
}
