import React from 'react'

type Column<T> = { header: string; cell: (row: T) => React.ReactNode }

/** Read-only admin list with loading, error and empty states. */
export default function AdminTable<T>({ rows, columns, rowKey, loading, error, empty }: {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  loading: boolean
  error: string | null
  empty: string
}) {
  const message = error ? `Could not load this list: ${error}` : loading ? 'Loading…' : rows.length === 0 ? empty : null
  return (
    <div className="bg-bg-secondary border border-border rounded-xl overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full text-left font-body text-sm">
        <thead className="bg-bg-primary text-text-secondary">
          <tr>{columns.map((c) => <th key={c.header} className="px-6 py-4 font-medium whitespace-nowrap">{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border text-text-body">
          {message ? (
            <tr>
              <td colSpan={columns.length} className={`px-6 py-8 text-center ${error ? 'text-red-500' : 'text-text-secondary'}`}>{message}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>{columns.map((c) => <td key={c.header} className="px-6 py-4">{c.cell(row)}</td>)}</tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export function AdminHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display font-semibold text-3xl text-text-primary">{title}</h1>
      <p className="font-body text-text-secondary mt-1">{children}</p>
    </div>
  )
}
