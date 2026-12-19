import { createClient } from '@supabase/supabase-js'
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase/env'

/**
 * Anonymous, cookie-free client for public data (courses, open cohorts).
 * Lets pages that only read public rows stay statically cached with `revalidate`.
 */
export function createPublicClient() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
