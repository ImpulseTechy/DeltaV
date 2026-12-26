import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase/env'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })


  // Initialize Supabase client in proxy
  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Runs before every page, so it checks the session here instead of asking Supabase each time.
  // An expired session is still renewed. The dashboard and admin layouts ask Supabase themselves.
  let userId: string | undefined
  try {
    const { data } = await supabase.auth.getClaims()
    userId = data?.claims.sub
  } catch (err) {
    console.warn('[Proxy] Failed to fetch user session (network or Supabase error):', err)
  }

  const path = request.nextUrl.pathname

  const isDashboardRoute = path.startsWith('/dashboard')
  const isAdminRoute = path.startsWith('/admin')

  // 1. Redirect to /auth if accessing dashboard or admin and not authenticated
  if ((isDashboardRoute || isAdminRoute) && !userId) {
    const authUrl = new URL('/auth', request.url)
    authUrl.searchParams.set('next', path + request.nextUrl.search)
    return NextResponse.redirect(authUrl)
  }

  // 2. Redirect to /dashboard if accessing admin and role is not admin in profiles table
  if (isAdminRoute && userId) {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('[Proxy] Supabase query error checking admin role:', error)
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }

      if (!profile) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }

      if (profile.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    } catch (err) {
      console.error('[Proxy] Exception caught during admin check:', err)
      // Safeguard redirect if db check errors out
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static files (svg, png, jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
