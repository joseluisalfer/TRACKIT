import type { CycleUnit, Frequency, ISODate, Payment, Subscription } from '@/types'
import { addDays, addMonths, diffDays, todayISO } from './dates'

export interface Cycle { unit: CycleUnit; interval: number }
const STANDARD: Record<Exclude<Frequency, 'custom'>, Cycle> = {
  weekly: { unit: 'weeks', interval: 1 }, monthly: { unit: 'months', interval: 1 },
  quarterly: { unit: 'months', interval: 3 }, semiannual: { unit: 'months', interval: 6 },
  yearly: { unit: 'years', interval: 1 },
}
type CycleSource = Pick<Subscription, 'frequency' | 'interval' | 'unit'>

/** Ciclo efectivo de cobro: estándar o personalizado. */
export function cycleOf(s: CycleSource): Cycle {
  if (s.frequency === 'custom') return { unit: s.unit ?? 'months', interval: Math.max(1, Math.floor(s.interval ?? 1)) }
  return STANDARD[s.frequency]
}
/** Coste mensual equivalente de un importe repetido cada ciclo. Semana = 52/12 por mes. */
export function monthlyForCycle(amount: number, c: Cycle): number {
  if (c.unit === 'weeks') return (amount * 52) / 12 / c.interval
  if (c.unit === 'months') return amount / c.interval
  return amount / (12 * c.interval)
}
export const monthlyEquivalent = (amount: number, f: Exclude<Frequency, 'custom'>) => monthlyForCycle(amount, STANDARD[f])
export const yearlyEquivalent = (amount: number, f: Exclude<Frequency, 'custom'>) => monthlyEquivalent(amount, f) * 12
export const monthlyCost = (s: Subscription) => monthlyForCycle(s.amount, cycleOf(s))

/** n-ésimo cobro desde la fecha base (calculado desde la base: sin deriva). */
function occurrence(s: Subscription, n: number): ISODate {
  const { unit, interval } = cycleOf(s)
  if (unit === 'weeks') return addDays(s.nextChargeDate, 7 * interval * n)
  return addMonths(s.nextChargeDate, (unit === 'years' ? 12 : 1) * interval * n, s.billingDay)
}
const limit = (s: Subscription) => s.totalPayments ?? Infinity

/** ¿Le quedan pagos por hacer? (los ilimitados siempre) */
export const isOngoing = (s: Subscription, today: ISODate) =>
  s.totalPayments === undefined || occurrence(s, s.totalPayments - 1) >= today
/** Pagos que quedan (null = sin límite). */
export function remainingPayments(s: Subscription, today: ISODate): number | null {
  if (s.totalPayments === undefined) return null
  let n = 0
  while (n < s.totalPayments && occurrence(s, n) < today) n++
  return s.totalPayments - n
}
/** Cuenta para los totales: activa y con pagos pendientes. */
export const isCounted = (s: Subscription, today: ISODate = todayISO()) => s.status === 'active' && isOngoing(s, today)

export function totalMonthly(subs: Subscription[], today: ISODate = todayISO()): number {
  return subs.filter((s) => isCounted(s, today)).reduce((t, s) => t + monthlyCost(s), 0)
}
export const totalYearly = (subs: Subscription[], today?: ISODate) => totalMonthly(subs, today) * 12

/** Primer cobro >= from, o null si ya no quedan pagos. */
export function nextCharge(s: Subscription, from: ISODate): ISODate | null {
  let n = 0
  while (n < limit(s) && occurrence(s, n) < from) n++
  return n < limit(s) ? occurrence(s, n) : null
}

/** Cobros de las suscripciones activas en [from, to] (ambos incluidos). */
export function paymentsBetween(subs: Subscription[], from: ISODate, to: ISODate, today = from): Payment[] {
  const out: Payment[] = []
  for (const s of subs.filter((x) => x.status === 'active')) {
    let n = 0
    while (n < limit(s) && occurrence(s, n) < from) n++
    for (let d = occurrence(s, n); n < limit(s) && d <= to; d = occurrence(s, ++n)) {
      out.push({
        subscriptionId: s.id, name: s.name, amount: s.amount, currency: s.currency,
        category: s.category, date: d, daysLeft: diffDays(today, d),
      })
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name))
}

/** Gasto (o ingreso) previsto por mes: n meses desde el mes de `from`. */
export function monthlySeries(subs: Subscription[], from: ISODate, n: number) {
  const first = `${from.slice(0, 7)}-01`
  return Array.from({ length: n }, (_, i) => {
    const start = addMonths(first, i, 1)
    const end = addDays(addMonths(start, 1, 1), -1)
    const total = paymentsBetween(subs, start, end).reduce((t, p) => t + p.amount, 0)
    return { start, total: Math.round(total * 100) / 100 }
  })
}

/** Balance: ingresos − gastos, mensual o anual. */
export function balance(incomes: Subscription[], expenses: Subscription[], period: 'month' | 'year', today?: ISODate) {
  const k = period === 'year' ? 12 : 1
  const income = totalMonthly(incomes, today) * k
  const spend = totalMonthly(expenses, today) * k
  return { income, spend, profit: income - spend }
}
