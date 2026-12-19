import { NextResponse } from 'next/server'
import { getCertificateByCertId } from '@/lib/certificates/lookup'
import { generateCertificatePdf } from '@/lib/certificates/pdf'

// Certificates are public by design (shareable verify link), so the PDF is too.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ certId: string }> }
) {
  const { certId } = await params
  const cert = await getCertificateByCertId(certId)

  if (!cert || cert.revoked) {
    return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })
  }

  const bytes = await generateCertificatePdf({
    certId: cert.cert_id,
    studentName: cert.studentName,
    courseTitle: cert.courseTitle,
    startDate: cert.startDate,
    endDate: cert.endDate,
  })

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${cert.cert_id}.pdf"`,
      'Cache-Control': 'private, max-age=300',
    },
  })
}
