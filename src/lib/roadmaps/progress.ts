/**
 * Roadmap progress. Signed-in students' progress lives in the database; guests' lives in the
 * browser until they sign in, when importGuestProgress() moves it to their account.
 */
export type SavedStatus = 'in_progress' | 'completed'
export type Progress = Record<string, SavedStatus>

const PREFIX = 'dv_progress_'

/** The database says 'done' where the roadmap UI says 'completed'. */
export const toDbStatus = (status: SavedStatus) => (status === 'completed' ? 'done' : 'in_progress')

/** A topic can be in several roadmaps. Finished in one of them means finished. */
export function fromDbRows(rows: { node_id: string; status: string }[]): Progress {
  const progress: Progress = {}
  for (const row of rows) {
    if (row.status === 'done') progress[row.node_id] = 'completed'
    else if (row.status === 'in_progress' && !progress[row.node_id]) progress[row.node_id] = 'in_progress'
  }
  return progress
}

export function readGuestProgress(slug: string): Progress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PREFIX + slug) || '{}')
    if (!saved || typeof saved !== 'object') return {}
    return Object.fromEntries(
      Object.entries(saved).filter(([, s]) => s === 'completed' || s === 'in_progress')
    ) as Progress
  } catch {
    return {}
  }
}

const guestSlugs = () =>
  Object.keys(localStorage).filter((key) => key.startsWith(PREFIX)).map((key) => key.slice(PREFIX.length))

/** This browser's progress on some topics, whichever roadmap they were finished in. */
export function readGuestTopics(topicIds: string[]): Progress {
  const found: Progress = {}
  try {
    for (const slug of guestSlugs()) {
      for (const [id, status] of Object.entries(readGuestProgress(slug))) {
        if (topicIds.includes(id) && found[id] !== 'completed') found[id] = status
      }
    }
  } catch { /* Storage is blocked: nothing was saved. */ }
  return found
}

/** Saves one topic. Unticking it also unticks it in the other roadmaps that have it. */
export function saveGuestTopic(slug: string, id: string, status: SavedStatus) {
  const others = status === 'completed' ? [] : guestSlugs().filter((s) => s !== slug && readGuestProgress(s)[id])
  for (const s of [slug, ...others]) {
    localStorage.setItem(PREFIX + s, JSON.stringify({ ...readGuestProgress(s), [id]: status }))
  }
}

/** Moves this browser's guest progress into the signed-in account. Returns true if anything moved. */
export async function importGuestProgress(): Promise<boolean> {
  let moved = false
  for (const slug of guestSlugs()) {
    const guest = readGuestProgress(slug)
    if (Object.keys(guest).length === 0) continue
    const res = await fetch('/api/roadmaps/progress/bulk-import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roadmapSlug: slug,
        progress: Object.fromEntries(Object.entries(guest).map(([id, s]) => [id, toDbStatus(s)])),
      }),
    })
    // Keep the browser copy unless the server has it.
    if (!res.ok) continue
    localStorage.removeItem(PREFIX + slug)
    moved = true
  }
  return moved
}
