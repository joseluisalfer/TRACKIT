import type { ISODate } from '@/types'
import type { TKey, Params } from '@/i18n'
import { parseISO } from './dates'

type T = (key: TKey, params?: Params) => string

/** Formateadores ligados a un idioma (Intl.NumberFormat / Intl.DateTimeFormat). */
export function makeFormat(locale: string, t: T) {
  return {
    money: (n: number, currency = 'EUR') => new Intl.NumberFormat(locale, { style: 'currency', currency, useGrouping: 'always' as unknown as boolean }).format(n),
    dateLong: (s: ISODate) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parseISO(s)),
    // en-GB abrevia septiembre como "Sept": se normaliza a "Sep" para que quepa en los ejes de los gráficos.
    monthShort: (s: ISODate) => new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(parseISO(s)).replace(/^Sept$/, 'Sep'),
    monthYear: (s: ISODate) => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parseISO(s)),
    daysLabel: (n: number) => (n === 0 ? t('days.today') : n === 1 ? t('days.tomorrow') : t('days.in', { n })),
  }
}
export type Format = ReturnType<typeof makeFormat>
