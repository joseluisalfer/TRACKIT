import type { BuiltinCategory, CycleUnit, Frequency, Status } from '@/types'

/** Solo ids y colores: las etiquetas se traducen con `cat.*`, `freq.*` y `status.*`. */
export const CATEGORIES: { id: BuiltinCategory; color: string }[] = [
  { id: 'streaming', color: '#059669' }, { id: 'music', color: '#0d9488' },
  { id: 'software', color: '#2563eb' }, { id: 'gaming', color: '#7c3aed' },
  { id: 'productivity', color: '#d97706' }, { id: 'storage', color: '#64748b' },
  { id: 'fitness', color: '#dc2626' }, { id: 'other', color: '#a8a29e' },
]
/** Colores disponibles para categorías personalizadas. */
export const PALETTE = ['#e11d48', '#db2777', '#9333ea', '#4f46e5', '#0284c7', '#0891b2', '#16a34a', '#ca8a04', '#ea580c', '#78716c']
export const FREQUENCIES: { id: Frequency }[] = [
  { id: 'weekly' }, { id: 'monthly' }, { id: 'quarterly' }, { id: 'semiannual' }, { id: 'yearly' }, { id: 'custom' },
]
export const CYCLE_UNITS: CycleUnit[] = ['weeks', 'months', 'years']
export const STATUSES: { id: Status }[] = [{ id: 'active' }, { id: 'inactive' }, { id: 'cancelled' }]
export const CURRENCIES = ['EUR', 'USD', 'GBP']
export const DEFAULT_PROFILE_ID = 'p-default'
