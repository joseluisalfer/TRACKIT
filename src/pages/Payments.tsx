import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarClock, ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { addDays, addMonths, daysInMonth, parseISO, todayISO } from '@/utils/dates'
import { paymentsBetween } from '@/utils/finance'
import { useCategories } from '@/hooks/useCategories'
import { useI18n } from '@/hooks/useI18n'
import type { TKey } from '@/i18n'
import { EmptyState, Monogram } from '@/components/ui'
import type { Payment } from '@/types'

const WEEK: TKey[] = ['week.0', 'week.1', 'week.2', 'week.3', 'week.4', 'week.5', 'week.6']

export default function Payments() {
  const { subs } = useApp()
  const { t, fmt } = useI18n()
  const { dateLong, monthYear } = fmt
  const [params, setParams] = useSearchParams()
  const today = todayISO()
  const view = params.get('vista') === 'calendario' ? 'calendario' : 'lista'
  const [month, setMonth] = useState(`${today.slice(0, 7)}-01`)
  const [selected, setSelected] = useState<string | null>(null)

  const list = useMemo(() => paymentsBetween(subs, today, addDays(today, 90)), [subs, today])
  const monthEnd = addDays(addMonths(month, 1, 1), -1)
  const monthPays = useMemo(() => paymentsBetween(subs, month, monthEnd, today), [subs, month, monthEnd, today])
  const byDay = useMemo(() => {
    const m = new Map<string, Payment[]>()
    monthPays.forEach((p) => m.set(p.date, [...(m.get(p.date) ?? []), p]))
    return m
  }, [monthPays])

  const y = Number(month.slice(0, 4)), m0 = Number(month.slice(5, 7)) - 1
  const lead = (parseISO(month).getUTCDay() + 6) % 7
  const label = monthYear(month)
  const shown = selected && selected.startsWith(month.slice(0, 7)) ? (byDay.get(selected) ?? []) : monthPays
  const setView = (v: string) => setParams((p) => { p.set('vista', v); return p }, { replace: true })

  return (
    <div className="grid gap-6">
      <div><h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t('pay.title')}</h1><p className="mt-1 text-mute">{t('pay.subtitle')}</p></div>
      <div role="group" aria-label={t('pay.view')} className="inline-flex w-fit rounded-lg border border-line p-1">
        {(['lista', 'calendario'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
            className={`min-h-9 rounded-md px-4 text-sm font-medium transition-colors ${view === v ? 'bg-accent text-accent-ink' : 'text-mute hover:text-ink'}`}>{v === 'lista' ? t('pay.list') : t('pay.calendar')}</button>
        ))}
      </div>

      {view === 'lista' ? (
        list.length === 0 ? <EmptyState icon={<CalendarClock className="size-8" aria-hidden="true" />} title={t('pay.emptyTitle')} text={t('pay.emptyText')} /> : (
          <ul className="divide-y divide-line border-y border-line">{list.map((p) => <Row key={p.subscriptionId + p.date} p={p} />)}</ul>
        )
      ) : (
        <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
          <section aria-label={t('pay.calendar')}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold first-letter:uppercase" aria-live="polite">{label}</h2>
              <div className="flex">
                <button type="button" aria-label={t('pay.prev')} onClick={() => { setMonth(addMonths(month, -1, 1)); setSelected(null) }} className="grid size-10 place-items-center rounded-lg hover:bg-sunken"><ChevronLeft className="size-5" aria-hidden="true" /></button>
                <button type="button" aria-label={t('pay.next')} onClick={() => { setMonth(addMonths(month, 1, 1)); setSelected(null) }} className="grid size-10 place-items-center rounded-lg hover:bg-sunken"><ChevronRight className="size-5" aria-hidden="true" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 text-center text-xs text-mute">{WEEK.map((w) => <span key={w} className="py-1" aria-hidden="true">{t(w)}</span>)}</div>
            <div className="grid grid-cols-7 gap-y-1">
              {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
              {Array.from({ length: daysInMonth(y, m0) }, (_, i) => {
                const iso = `${month.slice(0, 7)}-${String(i + 1).padStart(2, '0')}`
                const pays = byDay.get(iso) ?? []
                const sel = selected === iso
                return (
                  <button key={iso} type="button" aria-pressed={sel} onClick={() => setSelected(sel ? null : iso)}
                    aria-label={pays.length ? t('pay.dayAria', { date: dateLong(iso), n: pays.length }) : dateLong(iso)}
                    className={`relative mx-auto grid size-11 place-items-center rounded-lg text-sm transition-colors ${sel ? 'bg-accent font-semibold text-accent-ink' : iso === today ? 'bg-sunken font-semibold' : 'hover:bg-sunken'}`}>
                    {i + 1}
                    {pays.length > 0 && <span aria-hidden="true" className={`absolute bottom-1 size-1.5 rounded-full ${sel ? 'bg-accent-ink' : 'bg-accent'}`} />}
                  </button>
                )
              })}
            </div>
          </section>
          <section aria-label={t('pay.charges')}>
            <h2 className="mb-2 font-semibold">{selected ? dateLong(selected) : t('pay.allMonth')}</h2>
            {shown.length === 0 ? <p className="py-4 text-sm text-mute">{t('pay.none')}</p> : <ul className="divide-y divide-line border-y border-line">{shown.map((p) => <Row key={p.subscriptionId + p.date} p={p} />)}</ul>}
          </section>
        </div>
      )}
    </div>
  )
}

function Row({ p }: { p: Payment }) {
  const { t, fmt } = useI18n()
  const cats = useCategories()
  const { money, dateLong, daysLabel } = fmt
  return (
    <li className="flex items-center gap-3 py-3.5">
      <Monogram name={p.name} category={p.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{p.name}</p>
        <p className={`text-sm ${p.daysLeft >= 0 && p.daysLeft <= 3 ? 'font-medium text-warn' : 'text-mute'}`}>{p.daysLeft >= 0 ? daysLabel(p.daysLeft) : t('pay.past')} · {dateLong(p.date)} · {cats.labelOf(p.category)}</p>
      </div>
      <span className="font-semibold">{money(p.amount, p.currency)}</span>
    </li>
  )
}
