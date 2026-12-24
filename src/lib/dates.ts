/**
 * Dates are always shown in Indian time. Without a time zone, the server (UTC on Vercel)
 * and each visitor's browser would format the same class time differently.
 */
const IST = 'Asia/Kolkata'

export function formatDate(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
) {
  return new Date(value).toLocaleDateString('en-IN', { ...options, timeZone: IST })
}

export function formatDateTime(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }
) {
  return `${new Date(value).toLocaleString('en-IN', { ...options, timeZone: IST })} IST`
}
