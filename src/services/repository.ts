import type { AppData, Subscription } from '@/types'
import { DEFAULT_PROFILE_ID } from '@/data/constants'
import { DEFAULT_LANG, type Lang } from '@/i18n'

/** `updatedAt` es null mientras los datos sean solo la demostración sin tocar. */
export interface Envelope { data: AppData; updatedAt: string | null }

/** Contrato de acceso a datos local. La nube (Supabase) se sincroniza aparte, ver services/cloud.ts. */
export interface DataRepository {
  load(): Promise<Envelope | null>
  save(e: Envelope): Promise<void>
}
export type ThemePref = 'system' | 'light' | 'dark'
export interface Reminders { enabled: boolean; daysBefore: number }
export interface Settings {
  /** 'system' sigue el modo claro/oscuro del dispositivo. */
  themePref: ThemePref; currency: string; language: Lang
  /** Id del perfil activo o 'all' para verlos todos juntos. */
  activeProfile: string
  period: 'month' | 'year'
  reminders: Reminders
}
export const DEFAULT_SETTINGS: Settings = {
  themePref: 'system', currency: 'EUR', language: DEFAULT_LANG,
  activeProfile: DEFAULT_PROFILE_ID, period: 'month', reminders: { enabled: false, daysBefore: 1 },
}
export const emptyData = (): AppData => ({
  profiles: [{ id: DEFAULT_PROFILE_ID, name: 'Personal' }], subscriptions: [], incomes: [], categories: [],
})

const DATA_KEY = 'trackit:data:v2'
const OLD_SUBS_KEY = 'trackit:subscriptions:v1'
const SET_KEY = 'trackit:settings:v1'
const read = <T,>(key: string): T | null => {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : null } catch { return null }
}
/** Rellena campos que no existían en versiones anteriores. */
export function normalize(d: Partial<AppData>): AppData {
  const base = emptyData()
  const profiles = d.profiles?.length ? d.profiles : base.profiles
  const fallback = profiles[0].id
  const isReal = (s: Subscription) => !s.id.startsWith('demo-')   // limpia los datos de ejemplo de versiones anteriores
  const fix = (s: Subscription): Subscription => ({ ...s, profileId: profiles.some((p) => p.id === s.profileId) ? s.profileId : fallback })
  return { profiles, subscriptions: (d.subscriptions ?? []).filter(isReal).map(fix), incomes: (d.incomes ?? []).filter(isReal).map(fix), categories: d.categories ?? [] }
}
export const localRepository: DataRepository = {
  async load() {
    const env = read<Envelope>(DATA_KEY)
    if (env) return { data: normalize(env.data), updatedAt: env.updatedAt }
    const old = read<Subscription[]>(OLD_SUBS_KEY)   // migración desde la v1 (solo suscripciones)
    if (old) return { data: normalize({ subscriptions: old.map((s) => ({ ...s, profileId: DEFAULT_PROFILE_ID })) }), updatedAt: new Date().toISOString() }
    return null
  },
  async save(e) { localStorage.setItem(DATA_KEY, JSON.stringify(e)) },
}
export const settingsStore = {
  load: (): Settings => {
    const s: Record<string, unknown> = { ...(read<Record<string, unknown>>(SET_KEY) ?? {}) }
    delete s.theme; delete s.demoSeeded   // campos de versiones anteriores
    const r = (s.reminders ?? {}) as Partial<Reminders>
    return { ...DEFAULT_SETTINGS, ...(s as Partial<Settings>), reminders: { ...DEFAULT_SETTINGS.reminders, ...r } }
  },
  save: (s: Settings) => localStorage.setItem(SET_KEY, JSON.stringify(s)),
}
