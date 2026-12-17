const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Parse a "YYYY-MM-DD" date (or ISO timestamp) without timezone shifting. */
function parse(value: string): Date {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(value: string | null | undefined, fallback = '—'): string {
  return value ? dateFormatter.format(parse(value)) : fallback
}

/** Today's date as "YYYY-MM-DD" in the user's local timezone. */
export function todayIso(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function isOverdue(dueDate: string | null | undefined, done = false): boolean {
  return !!dueDate && !done && dueDate.slice(0, 10) < todayIso()
}

export function percentage(part = 0, total = 0): number {
  return total > 0 ? Math.round((part / total) * 100) : 0
}
