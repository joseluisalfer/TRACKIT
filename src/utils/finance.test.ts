import { describe, expect, it } from 'vitest'
import { addMonths, diffDays } from './dates'
import { monthlyEquivalent, yearlyEquivalent, nextCharge, paymentsBetween, totalMonthly, monthlyCost, isOngoing, balance } from './finance'
import type { Subscription } from '@/types'

const sub = (o: Partial<Subscription>): Subscription => ({
  id: 'x', profileId: 'p', name: 'X', amount: 10, currency: 'EUR', frequency: 'monthly',
  nextChargeDate: '2026-01-31', billingDay: 31, category: 'other', status: 'active', createdAt: '2026-01-01', ...o,
})

describe('equivalencias (ejemplos del enunciado)', () => {
  it.each([
    [10, 'monthly', 10, 120], [30, 'quarterly', 10, 120], [60, 'yearly', 5, 60],
    [60, 'semiannual', 10, 120], [5, 'weekly', 21.6667, 260],
  ] as const)('%d € %s', (a, f, m, y) => {
    expect(monthlyEquivalent(a, f)).toBeCloseTo(m, 4)
    expect(yearlyEquivalent(a, f)).toBeCloseTo(y, 4)
  })
})
describe('fechas', () => {
  it('fin de mes con día ancla', () => {
    expect(addMonths('2026-01-31', 1, 31)).toBe('2026-02-28')
    expect(addMonths('2026-01-31', 2, 31)).toBe('2026-03-31')
  })
  it('año bisiesto', () => {
    expect(addMonths('2028-01-31', 1, 31)).toBe('2028-02-29')
    expect(addMonths('2024-02-29', 12, 29)).toBe('2025-02-28')
  })
  it('cambio de año y diffDays', () => {
    expect(addMonths('2026-11-15', 3)).toBe('2027-02-15')
    expect(diffDays('2026-03-28', '2026-03-30')).toBe(2)
  })
})
describe('cobros', () => {
  it('avanza una fecha pasada sin deriva', () => {
    expect(nextCharge(sub({}), '2026-03-01')).toBe('2026-03-31')
    expect(nextCharge(sub({}), '2026-02-01')).toBe('2026-02-28')
  })
  it('solo cuenta activas', () => {
    const s = [sub({}), sub({ status: 'cancelled' }), sub({ status: 'inactive' })]
    expect(totalMonthly(s)).toBe(10)
    expect(paymentsBetween(s, '2026-01-01', '2026-12-31')).toHaveLength(12)
  })
  it('semanal: 5 cobros en 29 días', () => {
    const w = sub({ frequency: 'weekly', nextChargeDate: '2026-06-01' })
    expect(paymentsBetween([w], '2026-06-01', '2026-06-29')).toHaveLength(5)
  })
})

describe('ciclos personalizados y número de pagos', () => {
  const custom = (o: Partial<Subscription>) => sub({ frequency: 'custom', interval: 2, unit: 'months', nextChargeDate: '2026-01-15', billingDay: 15, ...o })
  it('coste mensual de ciclos personalizados', () => {
    expect(monthlyCost(custom({ amount: 20 }))).toBeCloseTo(10, 6)                       // 20 € cada 2 meses
    expect(monthlyCost(custom({ amount: 10, unit: 'weeks', interval: 2 }))).toBeCloseTo(10 * 52 / 12 / 2, 6) // cada 2 semanas
    expect(monthlyCost(custom({ amount: 240, unit: 'years', interval: 2 }))).toBeCloseTo(10, 6) // cada 2 años
  })
  it('cada 2 meses genera los cobros correctos', () => {
    const p = paymentsBetween([custom({})], '2026-01-01', '2026-12-31').map((x) => x.date)
    expect(p).toEqual(['2026-01-15', '2026-03-15', '2026-05-15', '2026-07-15', '2026-09-15', '2026-11-15'])
  })
  it('un nº de pagos limitado termina y deja de contar', () => {
    const s = custom({ totalPayments: 3, amount: 20 })
    expect(paymentsBetween([s], '2026-01-01', '2027-12-31').map((x) => x.date)).toEqual(['2026-01-15', '2026-03-15', '2026-05-15'])
    expect(nextCharge(s, '2026-04-01')).toBe('2026-05-15')
    expect(nextCharge(s, '2026-06-01')).toBeNull()
    expect(isOngoing(s, '2026-05-15')).toBe(true)
    expect(isOngoing(s, '2026-05-16')).toBe(false)
    expect(totalMonthly([s], '2026-05-16')).toBe(0)
    expect(totalMonthly([s], '2026-02-01')).toBeCloseTo(10, 6)
  })
})
describe('balance ingresos - gastos', () => {
  it('mensual y anual', () => {
    const inc = [sub({ amount: 1900 })], exp = [sub({ amount: 100 }), sub({ amount: 120, frequency: 'yearly' })]
    const m = balance(inc, exp, 'month', '2026-01-01'), y = balance(inc, exp, 'year', '2026-01-01')
    expect(m.income).toBe(1900); expect(m.spend).toBeCloseTo(110, 6); expect(m.profit).toBeCloseTo(1790, 6)
    expect(y.profit).toBeCloseTo(1790 * 12, 6)
  })
})
