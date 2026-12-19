'use client'

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

/** Loads one admin resource from /api/admin/data; the setter allows optimistic updates. */
export function useAdminData<T>(resource: string, query = ''): {
  data: T[]
  setData: Dispatch<SetStateAction<T[]>>
  loading: boolean
  error: string | null
  reload: () => void
} {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/admin/data?resource=${encodeURIComponent(resource)}${query ? `&${query}` : ''}`, { cache: 'no-store' })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`)
        return body.data as T[]
      })
      .then((rows) => {
        if (!cancelled) {
          setData(rows)
          setError(null)
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [resource, query, version])

  return { data, setData, loading, error, reload: () => setVersion((v) => v + 1) }
}
