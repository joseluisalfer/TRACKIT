import type { Subscription } from '@/types'

/** Contrato de acceso a datos: sustituir por Supabase = otra clase que lo implemente. */
export interface SubscriptionRepository {
  list(): Promise<Subscription[]>
  saveAll(items: Subscription[]): Promise<void>
}
export interface Settings { theme: 'light' | 'dark'; currency: string; demoSeeded: boolean }
export const DEFAULT_SETTINGS: Settings = { theme: 'light', currency: 'EUR', demoSeeded: false }

const SUBS_KEY = 'trackit:subscriptions:v1'
const SET_KEY = 'trackit:settings:v1'
const read = <T,>(key: string): T | null => {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : null } catch { return null }
}
export const localRepository: SubscriptionRepository = {
  async list() { return read<Subscription[]>(SUBS_KEY) ?? [] },
  async saveAll(items) { localStorage.setItem(SUBS_KEY, JSON.stringify(items)) },
}
export const settingsStore = {
  load: (): Settings => ({ ...DEFAULT_SETTINGS, ...(read<Settings>(SET_KEY) ?? {}) }),
  save: (s: Settings) => localStorage.setItem(SET_KEY, JSON.stringify(s)),
}
