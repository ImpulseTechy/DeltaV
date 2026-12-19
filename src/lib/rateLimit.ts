import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

/** Best-effort client IP from Vercel's forwarding headers. */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  return (forwarded?.split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim()
}

/**
 * Fixed-window rate limit backed by the `rate_limits` table (service role only).
 * Returns a 429 response when over the limit, otherwise null and records the hit.
 * Fails open if the database is unreachable, so a DB hiccup never blocks real users.
 */
export async function rateLimit(
  req: Request,
  endpoint: string,
  { limit, windowSeconds }: { limit: number; windowSeconds: number }
): Promise<NextResponse | null> {
  const ip = clientIp(req)
  try {
    const admin = createAdminClient()
    const since = new Date(Date.now() - windowSeconds * 1000).toISOString()

    const { count, error } = await admin
      .from('rate_limits')
      .select('id', { count: 'exact', head: true })
      .eq('ip_address', ip)
      .eq('endpoint', endpoint)
      .gte('created_at', since)

    if (error) throw error

    if ((count ?? 0) >= limit) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(windowSeconds) } }
      )
    }

    await admin.from('rate_limits').insert({ ip_address: ip, endpoint })
    return null
  } catch (e) {
    console.error(`[rateLimit] ${endpoint} check failed, allowing request:`, e)
    return null
  }
}
