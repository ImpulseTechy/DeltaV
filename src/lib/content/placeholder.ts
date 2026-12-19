/**
 * Draft copy is written as "[PLACEHOLDER — …]" until the real text is confirmed.
 * Public pages hide these instead of showing internal notes to visitors.
 */
export function isPlaceholder(text: unknown): boolean {
  return typeof text === 'string' && text.includes('[PLACEHOLDER')
}

/** Returns the text, or null when it is still a placeholder. */
export function publishable<T>(text: T): T | null {
  return isPlaceholder(text) ? null : text
}
