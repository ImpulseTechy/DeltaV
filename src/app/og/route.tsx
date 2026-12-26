import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

const TYPES: Record<string, string> = { course: 'Course', workshop: 'Workshop', roadmap: 'Roadmap', topic: 'Topic', project: 'Project', interview: 'Interview questions' }

/** The picture shown when a link is shared on WhatsApp, Instagram or LinkedIn. */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const title = searchParams.get('title')?.slice(0, 100) ?? 'Stop studying theory. Start building systems.'
    const asked = searchParams.get('type') ?? ''
    const type = Object.hasOwn(TYPES, asked) ? TYPES[asked] : null
    const logo = `data:image/png;base64,${await readFile(join(process.cwd(), 'public/logo-cropped.png'), 'base64')}`

    return new ImageResponse(
      (
        <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, color: 'white', fontFamily: 'sans-serif', backgroundImage: 'linear-gradient(150deg, #1D283A, #0B101A)', borderBottom: '12px solid #FF7A1A' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
            <img src={logo} width={134} height={80} />
            <div style={{ fontSize: 44, letterSpacing: '-0.02em' }}>Delta V</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {type && <div style={{ fontSize: 30, color: '#FF9142', marginBottom: 16 }}>{type}</div>}
            <div style={{ fontSize: title.length > 48 ? 62 : 78, letterSpacing: '-0.03em', lineHeight: 1.12 }}>{title}</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, color: '#CBD5E1' }}>
            <div>For ECE and EEE students</div>
            <div>deltav.in</div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 },
    )
  } catch (e) {
    console.error(e)
    return new Response('Failed to generate the image', { status: 500 })
  }
}
