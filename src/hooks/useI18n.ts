import { useMemo } from 'react'
import { useApp } from '@/context/AppContext'
import { LANGS, translate, type Params, type TKey } from '@/i18n'
import { makeFormat } from '@/utils/format'

/** Idioma activo, función de traducción y formateadores. Cambian de identidad al cambiar el idioma. */
export function useI18n() {
  const { settings } = useApp()
  const lang = settings.language
  return useMemo(() => {
    const t = (key: TKey, params?: Params) => translate(lang, key, params)
    const locale = LANGS.find((l) => l.id === lang)!.locale
    return { t, lang, locale, fmt: makeFormat(locale, t) }
  }, [lang])
}
