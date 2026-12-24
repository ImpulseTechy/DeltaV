import { NextResponse } from 'next/server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * Verifies the caller is a signed-in admin. Returns a NextResponse to send back
 * when they are not, or the Supabase client and user when they are.
 */
export async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) } as const
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.role !== 'admin') {
    return { response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) } as const
  }

  return { supabase, user } as const
}

/**
 * Same check for admin pages that load data on the server. Call it in the page itself:
 * a layout does not protect the page inside it.
 */
export async function requireAdminPage() {
  const auth = await requireAdmin()
  if (auth.response) redirect(auth.response.status === 401 ? '/auth?next=/admin' : '/dashboard')
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}

/** Escapes user-supplied text before interpolating it into email HTML. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c])
}
