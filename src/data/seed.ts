import type { Category, Frequency, Subscription } from '@/types'
import { addDays, parseISO, todayISO } from '@/utils/dates'

type Row = [string, number, Frequency, Category, number]
/** [nombre, importe, frecuencia, categoría, días hasta el próximo cobro] */
const ROWS: Row[] = [
  ['Netflix', 13.99, 'monthly', 'streaming', 3],
  ['Spotify', 10.99, 'monthly', 'music', 9],
  ['Adobe Creative Cloud', 24.19, 'monthly', 'software', 14],
  ['iCloud+', 2.99, 'monthly', 'storage', 5],
  ['Notion', 96, 'yearly', 'productivity', 41],
  ['Xbox Game Pass', 39.99, 'quarterly', 'gaming', 22],
  ['Gimnasio', 29.9, 'monthly', 'fitness', 1],
  ['Disney+', 59.9, 'yearly', 'streaming', 120],
]
export function buildDemoData(today = todayISO()): Subscription[] {
  return ROWS.map(([name, amount, frequency, category, offset], i) => {
    const next = addDays(today, offset)
    return {
      id: `demo-${i}`, name, amount, currency: 'EUR', frequency, category, status: 'active',
      nextChargeDate: next, billingDay: parseISO(next).getUTCDate(), createdAt: today,
    }
  })
}
