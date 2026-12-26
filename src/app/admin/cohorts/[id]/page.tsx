'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Trash2, Video, Ban, Plus } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/dates'

type Session = {
  id: string
  title: string
  start_time: string
  duration_minutes: number
  join_link: string | null
  recording_url: string | null
  cancelled: boolean
}
type Material = { id: string; title: string; type: 'pdf' | 'repo' | 'link' | 'video'; url: string; week_number: number }
type Announcement = { id: string; title: string; content: string; created_at: string }
type Detail = {
  cohort: { id: string; course_id: string; start_date: string; end_date: string; courses: { title: string } | null }
  sessions: Session[]
  materials: Material[]
  announcements: Announcement[]
}

const inputCls =
  'w-full bg-bg-primary border border-border rounded p-2.5 text-text-primary text-sm focus:border-accent outline-none'
const cardCls = 'bg-bg-secondary border border-border rounded-xl p-6'
const btnCls =
  'bg-orange text-on-orange px-4 py-2 rounded-lg font-body text-sm font-bold inline-flex items-center gap-2 hover:bg-orange-dark transition-colors disabled:opacity-50'

const fmtDateTime = (iso: string) =>
  formatDateTime(iso)

export default function CohortClassroomAdminPage() {
  const { id } = useParams<{ id: string }>()
  const cohortId = decodeURIComponent(id)
  const { toast } = useToast()

  const [detail, setDetail] = useState<Detail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [session, setSession] = useState({ title: '', start: '', duration_minutes: '60', join_link: '' })
  const [material, setMaterial] = useState({ title: '', type: 'pdf', url: '', week_number: '1' })
  const [announcement, setAnnouncement] = useState({ title: '', content: '' })

  const fetchDetail = useCallback(async (): Promise<Detail> => {
    const res = await fetch(`/api/admin/data?resource=cohort&id=${encodeURIComponent(cohortId)}`, { cache: 'no-store' })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`)
    return body.data
  }, [cohortId])

  // Reload after a change; errors surface as toasts from the caller.
  const load = useCallback(async () => {
    setDetail(await fetchDetail())
  }, [fetchDetail])

  useEffect(() => {
    let cancelled = false
    fetchDetail()
      .then((data) => {
        if (!cancelled) {
          setDetail(data)
          setLoadError(null)
        }
      })
      .catch((e) => {
        if (!cancelled) setLoadError(errorMessage(e))
      })
    return () => {
      cancelled = true
    }
  }, [fetchDetail])

  const call = async (method: string, query: string, body?: unknown, success?: string) => {
    setBusy(true)
    try {
      const res = await fetch(`/api/admin/cohorts/${encodeURIComponent(cohortId)}/items${query}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
      if (success) toast(success, 'success')
      await load()
      return true
    } catch (e) {
      toast(errorMessage(e), 'error')
      return false
    } finally {
      setBusy(false)
    }
  }

  const addSession = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await call('POST', '', {
      kind: 'session',
      title: session.title,
      start_time: new Date(`${session.start}:00+05:30`).toISOString(),
      duration_minutes: session.duration_minutes,
      join_link: session.join_link,
    }, 'Session scheduled')
    if (ok) setSession({ title: '', start: '', duration_minutes: session.duration_minutes, join_link: session.join_link })
  }

  const addMaterial = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await call('POST', '', { kind: 'material', ...material }, 'Material added')
    if (ok) setMaterial({ title: '', type: material.type, url: '', week_number: material.week_number })
  }

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await call('POST', '', { kind: 'announcement', ...announcement }, 'Announcement posted')
    if (ok) setAnnouncement({ title: '', content: '' })
  }

  const remove = (kind: string, itemId: string, label: string) => {
    if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) return
    call('DELETE', `?kind=${kind}&itemId=${itemId}`, undefined, `${label[0].toUpperCase()}${label.slice(1)} deleted`)
  }

  const addRecording = (s: Session) => {
    const url = window.prompt('Recording URL (https://…)', s.recording_url ?? '')
    if (url === null) return
    call('PATCH', `?itemId=${s.id}`, { recording_url: url.trim() }, 'Recording link saved')
  }

  const toggleCancel = (s: Session) =>
    call('PATCH', `?itemId=${s.id}`, { cancelled: !s.cancelled }, s.cancelled ? 'Session restored' : 'Session cancelled')

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link href="/admin/courses" className="text-text-secondary hover:text-text-primary text-sm">← Course Manager</Link>
        <p className="text-red-500">Could not load cohort: {loadError}</p>
      </div>
    )
  }
  if (!detail) return <p className="text-text-secondary">Loading…</p>

  const { cohort, sessions, materials, announcements } = detail

  return (
    <div className="space-y-8 font-body">
      <div>
        <Link href="/admin/courses" className="text-text-secondary hover:text-text-primary text-sm">← Course Manager</Link>
        <h1 className="font-display font-semibold text-3xl text-text-primary mt-2">{cohort.courses?.title ?? cohort.course_id}</h1>
        <p className="text-text-secondary mt-1 font-mono text-xs">{cohort.id}</p>
        <p className="text-text-secondary mt-2 text-sm">Only students enrolled in this cohort can see what you add here.</p>
      </div>

      {/* Sessions */}
      <section className={cardCls}>
        <h2 className="font-display text-xl text-text-primary mb-4">Live sessions</h2>
        <form onSubmit={addSession} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[2fr_1.4fr_0.7fr_2fr_auto] gap-3 mb-6 items-end">
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Topic</span>
            <input required value={session.title} onChange={(e) => setSession({ ...session, title: e.target.value })} className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Starts (Indian time)</span>
            <input required type="datetime-local" value={session.start} onChange={(e) => setSession({ ...session, start: e.target.value })} className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Minutes</span>
            <input required type="number" min="5" value={session.duration_minutes} onChange={(e) => setSession({ ...session, duration_minutes: e.target.value })} className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Zoom / Meet link</span>
            <input type="url" value={session.join_link} onChange={(e) => setSession({ ...session, join_link: e.target.value })} placeholder="https://…" className={inputCls} />
          </label>
          <button disabled={busy} className={btnCls}><Plus className="w-4 h-4" /> Add</button>
        </form>

        {sessions.length === 0 ? (
          <p className="text-text-muted text-sm">No sessions scheduled.</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {sessions.map((s) => (
              <li key={s.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className={s.cancelled ? 'text-text-muted line-through' : 'text-text-primary'}>{s.title}</p>
                  <p className="text-xs text-text-secondary">
                    {fmtDateTime(s.start_time)} · {s.duration_minutes} min
                    {s.join_link ? ' · link set' : ' · no link'}
                    {s.recording_url ? ' · recording added' : ''}
                    {s.cancelled ? ' · cancelled' : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => addRecording(s)} disabled={busy} title="Add recording link" className="p-2 rounded bg-bg-raised text-text-secondary hover:text-text-primary">
                    <Video className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggleCancel(s)} disabled={busy} title={s.cancelled ? 'Restore' : 'Cancel session'} className="p-2 rounded bg-yellow-500/10 text-yellow-500 hover:text-text-primary">
                    <Ban className="w-4 h-4" />
                  </button>
                  <button onClick={() => remove('session', s.id, 'session')} disabled={busy} title="Delete" className="p-2 rounded bg-red-500/10 text-red-500 hover:text-text-primary">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Materials */}
      <section className={cardCls}>
        <h2 className="font-display text-xl text-text-primary mb-4">Materials</h2>
        <form onSubmit={addMaterial} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[2fr_1fr_2fr_0.6fr_auto] gap-3 mb-6 items-end">
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Title</span>
            <input required value={material.title} onChange={(e) => setMaterial({ ...material, title: e.target.value })} className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Type</span>
            <select value={material.type} onChange={(e) => setMaterial({ ...material, type: e.target.value })} className={inputCls}>
              <option value="pdf">PDF</option>
              <option value="repo">Code repo</option>
              <option value="video">Video</option>
              <option value="link">Link</option>
            </select>
          </label>
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">URL</span>
            <input required type="url" value={material.url} onChange={(e) => setMaterial({ ...material, url: e.target.value })} placeholder="https://…" className={inputCls} />
          </label>
          <label className="block">
            <span className="block text-text-secondary text-xs mb-1">Week</span>
            <input required type="number" min="1" value={material.week_number} onChange={(e) => setMaterial({ ...material, week_number: e.target.value })} className={inputCls} />
          </label>
          <button disabled={busy} className={btnCls}><Plus className="w-4 h-4" /> Add</button>
        </form>

        {materials.length === 0 ? (
          <p className="text-text-muted text-sm">No materials yet.</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {materials.map((m) => (
              <li key={m.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-text-primary hover:text-accent">{m.title}</a>
                  <p className="text-xs text-text-secondary">Week {m.week_number} · {m.type.toUpperCase()}</p>
                </div>
                <button onClick={() => remove('material', m.id, 'material')} disabled={busy} title="Delete" className="p-2 rounded bg-red-500/10 text-red-500 hover:text-text-primary">
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Announcements */}
      <section className={cardCls}>
        <h2 className="font-display text-xl text-text-primary mb-4">Announcements</h2>
        <form onSubmit={addAnnouncement} className="space-y-3 mb-6">
          <input required value={announcement.title} onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })} aria-label="Announcement title" placeholder="Title" className={inputCls} />
          <textarea required rows={3} value={announcement.content} onChange={(e) => setAnnouncement({ ...announcement, content: e.target.value })} aria-label="Announcement message" placeholder="Message to the cohort" className={inputCls} />
          <button disabled={busy} className={btnCls}><Plus className="w-4 h-4" /> Post</button>
        </form>

        {announcements.length === 0 ? (
          <p className="text-text-muted text-sm">No announcements yet.</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {announcements.map((a) => (
              <li key={a.id} className="py-3 flex items-start justify-between gap-2">
                <div>
                  <p className="text-text-primary">{a.title}</p>
                  <p className="text-sm text-text-body whitespace-pre-line">{a.content}</p>
                  <p className="text-xs text-text-muted mt-1">{formatDateTime(a.created_at)}</p>
                </div>
                <button onClick={() => remove('announcement', a.id, 'announcement')} disabled={busy} title="Delete" className="p-2 rounded bg-red-500/10 text-red-500 hover:text-text-primary">
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
