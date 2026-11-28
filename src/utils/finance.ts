import type { Frequency, ISODate, Payment, Subscription } from '@/types'
import { addDays, addMonths, diffDays } from './dates'

const MONTHS_PER_CYCLE: Record<Exclude<Frequency, 'weekly'>, number> = {
  monthly: 1, quarterly: 3, semiannual: 6, yearly: 12,
}

/** Coste mensual equivalente. Semanal = 52 semanas / 12 meses. */
export function monthlyEquivalent(amount: number, f: Frequency): number {
  return f === 'weekly' ? (amount * 52) / 12 : amount / MONTHS_PER_CYCLE[f]
}
export const yearlyEquivalent = (amount: number, f: Frequency) =>
  monthlyEquivalent(amount, f) * 12

export const isCounted = (s: Subscription) => s.status === 'active'

export function totalMonthly(subs: Subscription[]): number {
  return subs.filter(isCounted).reduce((t, s) => t + monthlyEquivalent(s.amount, s.frequency), 0)
}
export const totalYearly = (subs: Subscription[]) => totalMonthly(subs) * 12

/** n-ésimo cobro desde la fecha base (calculado desde la base: sin deriva). */
function occurrence(s: Subscription, n: number): ISODate {
  return s.frequency === 'weekly'
    ? addDays(s.nextChargeDate, 7 * n)
    : addMonths(s.nextChargeDate, MONTHS_PER_CYCLE[s.frequency] * n, s.billingDay)
}

/** Primer cobro >= from (avanza si la fecha guardada ya pasó). */
export function nextCharge(s: Subscription, from: ISODate): ISODate {
  let n = 0
  while (occurrence(s, n) < from) n++
  return occurrence(s, n)
}

/** Cobros de las suscripciones activas en [from, to] (ambos incluidos). */
export function paymentsBetween(subs: Subscription[], from: ISODate, to: ISODate, today = from): Payment[] {
  const out: Payment[] = []
  for (const s of subs.filter(isCounted)) {
    let n = 0
    while (occurrence(s, n) < from) n++
    for (let d = occurrence(s, n); d <= to; d = occurrence(s, ++n)) {
      out.push({
        subscriptionId: s.id, name: s.name, amount: s.amount, currency: s.currency,
        category: s.category, date: d, daysLeft: diffDays(today, d),
      })
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name))
}

/** Gasto previsto por mes: n meses desde el mes de `from`. */
export function monthlySeries(subs: Subscription[], from: ISODate, n: number) {
  const first = `${from.slice(0, 7)}-01`
  return Array.from({ length: n }, (_, i) => {
    const start = addMonths(first, i, 1)
    const end = addDays(addMonths(start, 1, 1), -1)
    const total = paymentsBetween(subs, start, end).reduce((t, p) => t + p.amount, 0)
    return { start, total: Math.round(total * 100) / 100 }
  })
}
