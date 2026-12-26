import { NextResponse } from 'next/server'
import { isSignedIn } from '@/lib/auth/signedIn'
import { TEMPLATES, type TemplateName } from '@/lib/templates'

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (!Object.hasOwn(TEMPLATES, file)) return new Response('Not found', { status: 404 })
  if (!(await isSignedIn())) return NextResponse.redirect(new URL('/auth?next=/templates', request.url))
  const { type, read } = TEMPLATES[file as TemplateName]
  return new Response(new Uint8Array(await read()), {
    headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="DeltaV-${file}"`, 'Cache-Control': 'private, no-store' },
  })
}
