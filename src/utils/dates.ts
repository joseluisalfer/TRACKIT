import type { ISODate } from '@/types'

/** Todo el cálculo de fechas es en UTC sobre 'YYYY-MM-DD': sin husos ni DST. */
export function parseISO(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
export function toISO(d: Date): ISODate {
  return d.toISOString().slice(0, 10)
}
/** "Hoy" en la zona del usuario, como ISO (no UTC, para evitar desfases). */
export function todayISO(now = new Date()): ISODate {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}
export function daysInMonth(year: number, month0: number): number {
  return new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate()
}
export function addDays(s: ISODate, n: number): ISODate {
  const d = parseISO(s)
  d.setUTCDate(d.getUTCDate() + n)
  return toISO(d)
}
/** Suma meses respetando el día ancla (31 ene +1 = 28/29 feb; +2 = 31 mar). */
export function addMonths(s: ISODate, months: number, anchorDay?: number): ISODate {
  const d = parseISO(s)
  const day = anchorDay ?? d.getUTCDate()
  const total = d.getUTCFullYear() * 12 + d.getUTCMonth() + months
  const y = Math.floor(total / 12)
  const m = ((total % 12) + 12) % 12
  return toISO(new Date(Date.UTC(y, m, Math.min(day, daysInMonth(y, m)))))
}
export function diffDays(from: ISODate, to: ISODate): number {
  return Math.round((parseISO(to).getTime() - parseISO(from).getTime()) / 86_400_000)
}
