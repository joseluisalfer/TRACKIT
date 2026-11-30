import type { Category, Frequency, Income, Subscription } from '@/types'
import { addDays, parseISO, todayISO } from '@/utils/dates'
import { DEFAULT_PROFILE_ID } from './constants'

type Row = [string, number, Frequency, Category, number]
/** [nombre, importe, frecuencia, categoría, días hasta el próximo cobro] */
const ROWS: Row[] = [
  ['Netflix', 13.99, 'monthly', 'streaming', 3], ['Spotify', 10.99, 'monthly', 'music', 9],
  ['Adobe Creative Cloud', 24.19, 'monthly', 'software', 14], ['iCloud+', 2.99, 'monthly', 'storage', 5],
  ['Notion', 96, 'yearly', 'productivity', 41], ['Xbox Game Pass', 39.99, 'quarterly', 'gaming', 22],
  ['Gimnasio', 29.9, 'monthly', 'fitness', 1], ['Disney+', 59.9, 'yearly', 'streaming', 120],
]
const make = (id: string, name: string, amount: number, frequency: Frequency, category: Category, next: string, today: string): Subscription => ({
  id, profileId: DEFAULT_PROFILE_ID, name, amount, currency: 'EUR', frequency, category, status: 'active',
  nextChargeDate: next, billingDay: parseISO(next).getUTCDate(), createdAt: today,
})
export function buildDemoData(today = todayISO()): { subscriptions: Subscription[]; incomes: Income[] } {
  return {
    subscriptions: ROWS.map(([n, a, f, c, off], i) => make(`demo-${i}`, n, a, f, c, addDays(today, off), today)),
    incomes: [make('demo-inc-0', 'Nómina', 1900, 'monthly', 'other', addDays(today, 4), today)],
  }
}
