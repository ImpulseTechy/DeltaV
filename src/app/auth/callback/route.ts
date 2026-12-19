import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { safeNextPath } from '@/lib/auth/redirect'

function authError(origin: string, message: string) {
  return NextResponse.redirect(`${origin}/auth?error=${encodeURIComponent(message)}`)
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const rawNext = searchParams.get('next')
  const next = rawNext ? safeNextPath(rawNext) : null

  // Supabase/Google send errors back as query params (e.g. access_denied, redirect mismatch)
  const providerError = searchParams.get('error_description') || searchParams.get('error')
  if (providerError) {
    console.error('[auth/callback] Provider error:', providerError)
    return authError(origin, providerError)
  }

  if (!code) {
    return authError(origin, 'Sign-in link is missing its code. Please try again.')
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    console.error('[auth/callback] exchangeCodeForSession failed:', error.message)
    return authError(origin, 'Could not complete sign-in. Please try again from the same browser.')
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    // A DB trigger creates the profile row on sign-up, so check `onboarded`, not existence.
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, role, onboarded')
      .eq('id', user.id)
      .maybeSingle()

    if (!profile || !profile.onboarded) {
      const redirectUrl = next ? `/onboarding?next=${encodeURIComponent(next)}` : '/onboarding'
      return NextResponse.redirect(`${origin}${redirectUrl}`)
    }

    if (profile.role === 'admin' && !next) {
      return NextResponse.redirect(`${origin}/admin`)
    }
  }

  return NextResponse.redirect(`${origin}${next ?? '/dashboard'}`)
}
