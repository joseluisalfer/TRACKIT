import type { Category, Frequency, Status } from '@/types'

export const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: 'streaming', label: 'Streaming', color: '#059669' },
  { id: 'music', label: 'Música', color: '#0d9488' },
  { id: 'software', label: 'Software', color: '#2563eb' },
  { id: 'gaming', label: 'Gaming', color: '#7c3aed' },
  { id: 'productivity', label: 'Productividad', color: '#d97706' },
  { id: 'storage', label: 'Almacenamiento', color: '#64748b' },
  { id: 'fitness', label: 'Fitness', color: '#dc2626' },
  { id: 'other', label: 'Otros', color: '#a8a29e' },
]
export const FREQUENCIES: { id: Frequency; label: string; short: string }[] = [
  { id: 'weekly', label: 'Semanal', short: 'sem' },
  { id: 'monthly', label: 'Mensual', short: 'mes' },
  { id: 'quarterly', label: 'Trimestral', short: 'trim' },
  { id: 'semiannual', label: 'Semestral', short: 'sem.' },
  { id: 'yearly', label: 'Anual', short: 'año' },
]
export const STATUSES: { id: Status; label: string }[] = [
  { id: 'active', label: 'Activa' },
  { id: 'inactive', label: 'Pausada' },
  { id: 'cancelled', label: 'Cancelada' },
]
export const CURRENCIES = ['EUR', 'USD', 'GBP']
export const categoryOf = (id: Category) => CATEGORIES.find((c) => c.id === id)!
export const freqOf = (id: Frequency) => FREQUENCIES.find((f) => f.id === id)!
