import type { ISODate } from '@/types'
import { parseISO } from './dates'

export const money = (n: number, currency = 'EUR') =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency }).format(n)
export const dateLong = (s: ISODate) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parseISO(s))
export const monthShort = (s: ISODate) =>
  new Intl.DateTimeFormat('es-ES', { month: 'short', timeZone: 'UTC' }).format(parseISO(s))
export const daysLabel = (n: number) => (n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`)
