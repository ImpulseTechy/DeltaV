import { CONTACT_EMAIL } from '@/lib/site'
import { NextResponse } from 'next/server'
import { getCertificateByCertId } from '@/lib/certificates/lookup'
import { generateCertificatePdf, UnprintableNameError } from '@/lib/certificates/pdf'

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

  let bytes: Uint8Array
  try {
    bytes = await generateCertificatePdf({
      certId: cert.cert_id,
      studentName: cert.studentName,
      courseTitle: cert.courseTitle,
      startDate: cert.startDate,
      endDate: cert.endDate,
    })
  } catch (error) {
    if (!(error instanceof UnprintableNameError)) throw error
    return NextResponse.json(
      { error: `The name on this certificate is not in English letters, so it cannot be printed. Please email ${CONTACT_EMAIL} to have it reissued.` },
      { status: 422 }
    )
  }

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${cert.cert_id}.pdf"`,
      'Cache-Control': 'private, max-age=300',
    },
  })
}
