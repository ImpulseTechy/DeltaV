import { NOTES_IDS, getNotes } from '@/lib/notes/notes'
import { notesPdf } from '@/lib/notes/pdf'

// Built once with the site and then served as a plain file.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return NOTES_IDS.map((slug) => ({ slug }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const notes = getNotes(slug)
  if (!notes) return new Response('Not found', { status: 404 })
  return new Response(Buffer.from(await notesPdf(slug, notes)), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="DeltaV-notes-${slug}.pdf"` },
  })
}
