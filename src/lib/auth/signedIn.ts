import { createClient } from '@/lib/supabase/server'

/** Whether a student is signed in. When the sign-in service cannot be reached, they count as signed out. */
export async function isSignedIn(): Promise<boolean> {
  // Outside the try: this is how Next.js learns that the page depends on the visitor.
  const supabase = await createClient()
  try {
    const { data } = await supabase.auth.getClaims()
    return Boolean(data?.claims.sub)
  } catch (err) {
    console.warn('[isSignedIn] Could not check the session:', err)
    return false
  }
}
