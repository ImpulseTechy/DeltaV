/**
 * Returns a same-origin relative path that is safe to redirect to, or the fallback.
 * Blocks open redirects such as `//evil.com`, `/\evil.com` and absolute URLs.
 */
export function safeNextPath(next: string | null | undefined, fallback = '/dashboard'): string {
  if (!next) return fallback
  const path = next.startsWith('/') ? next : `/${next}`
  if (path.startsWith('//') || path.startsWith('/\\') || /[\r\n\t]/.test(path)) return fallback
  try {
    const url = new URL(path, 'http://internal.local')
    if (url.origin !== 'http://internal.local') return fallback
    return url.pathname + url.search + url.hash
  } catch {
    return fallback
  }
}
