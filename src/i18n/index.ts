import { es } from './es'
import { en } from './en'

export type Lang = 'es' | 'en'
export type TKey = keyof typeof es
export const DEFAULT_LANG: Lang = 'es'
/** Los nombres de idioma se muestran en su propio idioma. */
export const LANGS: { id: Lang; label: string; locale: string }[] = [
  { id: 'es', label: 'Español', locale: 'es-ES' },
  { id: 'en', label: 'English', locale: 'en-GB' },
]
const dict: Record<Lang, Record<TKey, string>> = { es, en }
export type Params = Record<string, string | number>

export function translate(lang: Lang, key: TKey, params?: Params): string {
  const d = dict[lang]
  const one = `${key}.one` as TKey
  const k = params?.n === 1 && one in d ? one : key
  return (d[k] ?? key).replace(/\{(\w+)\}/g, (_, p: string) => String(params?.[p] ?? ''))
}
