import { PDFDocument, rgb, StandardFonts, type PDFFont } from 'pdf-lib'
import { formatDate } from '@/lib/dates'

/** The largest size, up to `max`, at which the text fits the width. */
function fitSize(font: PDFFont, text: string, max: number, maxWidth: number) {
  return Math.min(max, (max * maxWidth) / font.widthOfTextAtSize(text, max))
}

/**
 * The built-in PDF fonts only cover Western European letters. Other accented letters lose
 * their accent (Ā becomes A); anything else, such as Hindi script, cannot be printed.
 */
function printable(font: PDFFont, text: string) {
  const supported = new Set(font.getCharacterSet())
  const ok = (s: string) => [...s].every((c) => supported.has(c.codePointAt(0)!))
  return [...text.normalize('NFC')]
    .map((c) => (ok(c) ? c : c.normalize('NFD').replace(/\p{M}/gu, '')))
    .filter(ok)
    .join('')
    .trim()
}

export type CertificatePdfData = {
  certId: string
  studentName: string
  courseTitle: string
  startDate: string
  endDate: string
}

export class UnprintableNameError extends Error {}

/** Renders a Delta V certificate of completion as PDF bytes. */
export async function generateCertificatePdf(data: CertificatePdfData): Promise<Uint8Array> {
  // Generate PDF using pdf-lib
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([1123, 794]) // A4 landscape
  const { width, height } = page.getSize()

  // Background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: rgb(0.070, 0.070, 0.070), // #121212
  })

  // Orange Border
  const inset = 20
  page.drawRectangle({
    x: inset,
    y: inset,
    width: width - inset * 2,
    height: height - inset * 2,
    borderColor: rgb(1.0, 0.420, 0.0), // #FF6B00
    borderWidth: 3,
  })

  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const courier = await pdfDoc.embedFont(StandardFonts.CourierBold)

  // Logo Area
  const logoY = height - 100
  // Triangle (Δ)
  page.drawLine({
    start: { x: width / 2, y: logoY + 20 },
    end: { x: width / 2 - 15, y: logoY - 10 },
    thickness: 3,
    color: rgb(1.0, 0.420, 0.0)
  })
  page.drawLine({
    start: { x: width / 2, y: logoY + 20 },
    end: { x: width / 2 + 15, y: logoY - 10 },
    thickness: 3,
    color: rgb(1.0, 0.420, 0.0)
  })
  page.drawLine({
    start: { x: width / 2 - 15, y: logoY - 10 },
    end: { x: width / 2 + 15, y: logoY - 10 },
    thickness: 3,
    color: rgb(1.0, 0.420, 0.0)
  })

  // "DELTA V" Text
  const deltaVText = "DELTA V"
  const deltaVWidth = helveticaBold.widthOfTextAtSize(deltaVText, 28)
  page.drawText(deltaVText, {
    x: width / 2 - deltaVWidth / 2,
    y: logoY - 45,
    size: 28,
    font: helveticaBold,
    color: rgb(1, 1, 1),
  })

  // Subtitle
  const subText = "LEARN · BUILD · LAUNCH"
  const subWidth = helvetica.widthOfTextAtSize(subText, 10)
  page.drawText(subText, {
    x: width / 2 - subWidth / 2,
    y: logoY - 65,
    size: 10,
    font: helvetica,
    color: rgb(0.63, 0.63, 0.66), // #A1A1AA
  })

  // Horizontal Divider
  page.drawLine({
    start: { x: width / 2 - 200, y: height - 200 },
    end: { x: width / 2 + 200, y: height - 200 },
    thickness: 1,
    color: rgb(1.0, 0.420, 0.0)
  })

  // Center Content
  const certText = "CERTIFICATE OF COMPLETION"
  const certWidth = helveticaBold.widthOfTextAtSize(certText, 14)
  page.drawText(certText, {
    x: width / 2 - certWidth / 2,
    y: height - 240,
    size: 14,
    font: helveticaBold,
    color: rgb(0.63, 0.63, 0.66),
  })

  const studentName = printable(helveticaBold, data.studentName)
  if (!studentName) throw new UnprintableNameError()
  const textWidth = width - 200
  const nameSize = fitSize(helveticaBold, studentName, 52, textWidth)
  const nameWidth = helveticaBold.widthOfTextAtSize(studentName, nameSize)
  page.drawText(studentName, {
    x: width / 2 - nameWidth / 2,
    y: height - 310,
    size: nameSize,
    font: helveticaBold,
    color: rgb(1, 1, 1),
  })

  const hasCompletedText = "has successfully completed"
  const hasCompletedWidth = helvetica.widthOfTextAtSize(hasCompletedText, 14)
  page.drawText(hasCompletedText, {
    x: width / 2 - hasCompletedWidth / 2,
    y: height - 370,
    size: 14,
    font: helvetica,
    color: rgb(0.63, 0.63, 0.66),
  })

  const courseName = printable(helveticaBold, data.courseTitle) || 'Delta V Course'
  const courseSize = fitSize(helveticaBold, courseName, 28, textWidth)
  const courseWidth = helveticaBold.widthOfTextAtSize(courseName, courseSize)
  page.drawText(courseName, {
    x: width / 2 - courseWidth / 2,
    y: height - 415,
    size: courseSize,
    font: helveticaBold,
    color: rgb(1.0, 0.420, 0.0),
  })

  const startDate = formatDate(data.startDate, { day: 'numeric', month: 'long' })
  const endDate = formatDate(data.endDate, { day: 'numeric', month: 'long', year: 'numeric' })
  const datesText = `${startDate} – ${endDate}`
  const datesWidth = helvetica.widthOfTextAtSize(datesText, 13)
  page.drawText(datesText, {
    x: width / 2 - datesWidth / 2,
    y: height - 455,
    size: 13,
    font: helvetica,
    color: rgb(0.63, 0.63, 0.66),
  })

  // Bottom Section
  const bottomY = 80
  
  // Left: Issued by
  page.drawText("Issued by", { x: 100, y: bottomY + 20, size: 10, font: helvetica, color: rgb(0.32, 0.32, 0.35) }) // #52525B
  page.drawText("Delta V", { x: 100, y: bottomY, size: 14, font: helveticaBold, color: rgb(1, 1, 1) })
  page.drawText("Orbital Research Lab Pvt. Ltd.", { x: 100, y: bottomY - 15, size: 11, font: helvetica, color: rgb(0.32, 0.32, 0.35) })

  // Center: Triangle
  page.drawLine({
    start: { x: width / 2, y: bottomY + 15 },
    end: { x: width / 2 - 10, y: bottomY - 5 },
    thickness: 2,
    color: rgb(1.0, 0.420, 0.0)
  })
  page.drawLine({
    start: { x: width / 2, y: bottomY + 15 },
    end: { x: width / 2 + 10, y: bottomY - 5 },
    thickness: 2,
    color: rgb(1.0, 0.420, 0.0)
  })
  page.drawLine({
    start: { x: width / 2 - 10, y: bottomY - 5 },
    end: { x: width / 2 + 10, y: bottomY - 5 },
    thickness: 2,
    color: rgb(1.0, 0.420, 0.0)
  })

  // Right: Certificate ID & Verify
  const certIdLabel = "Certificate ID"
  page.drawText(certIdLabel, { x: width - 250, y: bottomY + 20, size: 10, font: helvetica, color: rgb(0.32, 0.32, 0.35) })
  page.drawText(data.certId, { x: width - 250, y: bottomY, size: 13, font: courier, color: rgb(1.0, 0.420, 0.0) })
  page.drawText(`Verify: deltav.in/verify/${data.certId}`, { x: width - 250, y: bottomY - 15, size: 10, font: helvetica, color: rgb(0.32, 0.32, 0.35) })

  return pdfDoc.save()
}
