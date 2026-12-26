const LOCALE = 'id-ID'
const DAY = 24 * 60 * 60 * 1000

/** Tanggal lokal dalam format YYYY-MM-DD. */
export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** Selisih hari kalender; positif berarti `date` sudah lewat. */
export function daysSince(iso: string, now: Date = new Date()): number {
  const date = new Date(iso)
  const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const b = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((a - b) / DAY)
}

export function formatTime(iso: string): string {
  const date = new Date(iso)
  return `${String(date.getHours()).padStart(2, '0')}.${String(date.getMinutes()).padStart(2, '0')}`
}

/** Contoh: "Rabu, 9 Desember". */
export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
}

/** Contoh: "14 Des". */
export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(new Date(iso))
}

export function formatWeekday(date: Date): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: 'long' }).format(date)
}

/** Contoh: "Hari ini, 13.10", "Kemarin", atau "7 Des". */
export function formatWhen(iso: string, now: Date = new Date()): string {
  const days = daysSince(iso, now)
  if (days === 0) return `Hari ini, ${formatTime(iso)}`
  if (days === 1) return 'Kemarin'
  return formatShortDate(iso)
}

/** Contoh: "Hari ini", "Kemarin", atau "5 hari lalu". */
export function formatDaysAgo(iso: string, now: Date = new Date()): string {
  const days = daysSince(iso, now)
  if (days <= 0) return 'Hari ini'
  if (days === 1) return 'Kemarin'
  return `${days} hari lalu`
}

/** Contoh: 3.8 menjadi "3,8". */
export function formatKg(kg: number): string {
  return new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(kg)
}

/** Label bulan singkat dari YYYY-MM, misalnya "Des". */
export function formatMonth(month: string): string {
  const [year = 1970, index = 1] = month.split('-').map(Number)
  return new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(new Date(year, index - 1, 1))
}

/** Contoh: ["Mochi", "Oreo", "Blu"] menjadi "Mochi, Oreo & Blu". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`
}

export function matches(query: string, ...fields: string[]): boolean {
  const needle = query.trim().toLowerCase()
  return !needle || fields.some((field) => field.toLowerCase().includes(needle))
}
