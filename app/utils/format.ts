/*
 * Formatting helpers, copied from Sandrone UI (`projects/ui/app/utils/format.ts`). Deterministic for a given input
 * and time zone; for dates on SSR pages use <DateTime>, which renders UTC on the server and switches to the
 * viewer's time zone after hydration.
 */

const LOCALE = 'en'

/** `1536` -> `1.5 KiB`. */
export function formatBytes(bytes: number | null | undefined, fractionDigits = 1): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return '–'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KiB', 'MiB', 'GiB', 'TiB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toFixed(value >= 100 ? 0 : fractionDigits)} ${units[unit]}`
}

export interface DateFormatOptions {
  /** IANA time zone; default: the runtime's (use `'UTC'` for deterministic output). */
  timeZone?: string
}

function toDate(value: string | number | Date): Date {
  if (value instanceof Date) return value
  // a plain `YYYY-MM-DD` (GraphQL `Date`) is a calendar date, not an instant: pin it to UTC noon
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T12:00:00Z`)
  return new Date(value)
}

/** `28 Nov 2026`. Calendar dates (`YYYY-MM-DD`) are always shown as written. */
export function formatDate(value: string | number | Date | null | undefined, options: DateFormatOptions = {}): string {
  if (value === null || value === undefined || value === '') return '–'
  const calendar = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: calendar ? 'UTC' : options.timeZone
  }).format(toDate(value))
}

/** `28 Nov 2026, 14:05`. */
export function formatDateTime(value: string | number | Date | null | undefined, options: DateFormatOptions = {}): string {
  if (value === null || value === undefined || value === '') return '–'
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: options.timeZone,
    timeZoneName: options.timeZone === 'UTC' ? 'short' : undefined
  }).format(toDate(value))
}

/** First 7 characters of a commit SHA. */
export function shortSha(sha: string): string {
  return sha.slice(0, 7)
}

/** First line of a commit message. */
export function commitSummary(message: string): string {
  return message.split(/\r?\n/, 1)[0] ?? ''
}
