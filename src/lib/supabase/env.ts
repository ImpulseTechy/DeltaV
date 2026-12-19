/**
 * Supabase public config. Falls back to a placeholder only so `next build` works without
 * env vars; `isSupabaseConfigured` lets the UI show a clear error instead of failing silently.
 */
const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured =
  rawUrl.startsWith('https://') &&
  !rawUrl.includes('placeholder') &&
  !!rawKey &&
  !rawKey.includes('placeholder') &&
  !rawKey.includes('your_')

export const supabaseUrl = isSupabaseConfigured ? rawUrl : 'https://placeholder-url.supabase.co'
export const supabaseAnonKey = isSupabaseConfigured ? rawKey : 'placeholder-anon-key'
