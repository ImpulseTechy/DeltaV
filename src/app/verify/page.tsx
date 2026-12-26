import { pageMetadata } from '@/lib/site'
import { redirect } from 'next/navigation'
import Button from '@/components/ui/Button'

export const metadata = pageMetadata({
  title: 'Verify a Certificate',
  description: 'Colleges and employers: check that a Delta V certificate is genuine by entering the certificate ID printed on it.',
  path: '/verify',
})

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams
  const certId = (Array.isArray(id) ? id[0] : id)?.trim().toUpperCase()
  if (certId) redirect(`/verify/${encodeURIComponent(certId)}`)

  // A plain GET form, so it works before (or without) JavaScript.
  return (
    <div className="w-full max-w-[520px] mx-auto py-16 px-4">
      <h1 className="font-display font-semibold text-text-primary leading-tight mb-3">Verify a certificate</h1>
      <p className="font-body text-text-secondary mb-8">Enter the ID printed at the bottom right of the certificate.</p>
      <form action="/verify" className="flex flex-col sm:flex-row gap-3">
        <input
          name="id"
          aria-label="Certificate ID"
          placeholder="DV-2026-ABC123"
          required
          maxLength={30}
          autoCapitalize="characters"
          autoComplete="off"
          className="flex-1 min-w-0 bg-bg-secondary border border-border rounded-md px-4 py-3 text-text-primary font-mono uppercase placeholder:text-text-muted focus:outline-none focus:border-accent"
        />
        <Button type="submit" size="lg">Verify</Button>
      </form>
    </div>
  )
}
