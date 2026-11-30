import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Ban, Pause, Pencil, Play, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { STATUSES } from '@/data/constants'
import type { Subscription } from '@/types'
import { useCategories } from '@/hooks/useCategories'
import { useI18n } from '@/hooks/useI18n'
import { todayISO } from '@/utils/dates'
import { monthlyCost, nextCharge, remainingPayments } from '@/utils/finance'
import { Button, Confirm, EmptyState, IconBtn, Monogram, inputCls } from '@/components/ui'
import SubscriptionForm, { type Kind } from '@/components/SubscriptionForm'

/** Lista de gastos recurrentes (suscripciones) o de ingresos recurrentes: mismo motor, distintos textos. */
export default function Recurring({ kind }: { kind: Kind }) {
  const app = useApp()
  const income = kind === 'income'
  const items = income ? app.incomes : app.subs
  const save = income ? app.upsertIncome : app.upsert
  const del = income ? app.removeIncome : app.remove
  const { notify, profiles, activeProfile } = app
  const { t, fmt } = useI18n()
  const cats = useCategories()
  const { money, dateLong } = fmt
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState<{ open: boolean; editing: Subscription | null }>({ open: false, editing: null })
  const [toDelete, setToDelete] = useState<Subscription | null>(null)
  const q = params.get('q') ?? '', cat = params.get('cat') ?? '', st = params.get('estado') ?? '', sort = params.get('orden') ?? 'cobro'
  const today = todayISO()
  const setP = (k: string, v: string) => setParams((p) => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true })
  const showProfile = activeProfile === 'all' && profiles.length > 1
  const profileName = (id: string) => profiles.find((p) => p.id === id)?.name ?? ''

  const rows = useMemo(() => {
    const list = items
      .filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()) && (!cat || s.category === cat) && (!st || s.status === st))
      .map((s) => ({ s, next: nextCharge(s, today) }))
    list.sort(sort === 'precio' ? (a, b) => monthlyCost(b.s) - monthlyCost(a.s) : (a, b) => (a.next ?? '9999').localeCompare(b.next ?? '9999'))
    return list
  }, [items, q, cat, st, sort, today])

  const freqLabel = (s: Subscription) =>
    s.frequency === 'custom' ? t('freq.every', { cycle: t(`cycle.${s.unit ?? 'months'}`, { n: s.interval ?? 1 }) }) : t(`freq.${s.frequency}`)
  const setStatus = (s: Subscription, status: Subscription['status'], msg: string) => { save({ ...s, status }); notify(msg) }

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold tracking-tight md:text-3xl">{income ? t('inc.title') : t('subs.title')}</h1>
          <p className="mt-1 text-mute">{t(income ? 'inc.count' : 'subs.count', { n: items.length })}</p></div>
        <Button variant="primary" onClick={() => setForm({ open: true, editing: null })}><Plus className="size-4" aria-hidden="true" />{t('common.add')}</Button>
      </div>

      <div className={`grid gap-2 sm:grid-cols-2 ${income ? 'lg:grid-cols-[1fr_auto_auto]' : 'lg:grid-cols-[1fr_auto_auto_auto]'}`}>
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-mute" aria-hidden="true" />
          <input type="search" name="q" aria-label={t('subs.search')} autoComplete="off" spellCheck={false} placeholder={income ? t('inc.searchPh') : t('subs.searchPh')} value={q} onChange={(e) => setP('q', e.target.value)} className={`${inputCls} pl-9`} />
        </div>
        {!income && (
          <select aria-label={t('subs.category')} value={cat} onChange={(e) => setP('cat', e.target.value)} className={inputCls}>
            <option value="">{t('subs.allCats')}</option>{cats.list.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        )}
        <select aria-label={t('subs.status')} value={st} onChange={(e) => setP('estado', e.target.value)} className={inputCls}><option value="">{t('subs.allStatus')}</option>{STATUSES.map((s) => <option key={s.id} value={s.id}>{t(`status.${s.id}`)}</option>)}</select>
        <select aria-label={t('subs.sort')} value={sort} onChange={(e) => setP('orden', e.target.value)} className={inputCls}><option value="cobro">{t('subs.sortNext')}</option><option value="precio">{t('subs.sortPrice')}</option></select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={<Search className="size-8" aria-hidden="true" />}
          title={items.length ? t('subs.noResults') : income ? t('inc.emptyTitle') : t('dash.emptyTitle')}
          text={items.length ? t('subs.noResultsText') : income ? t('inc.emptyText') : t('subs.emptyText')} />
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map(({ s, next }) => {
            const left = remainingPayments(s, today)
            return (
              <li key={s.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 ${s.status !== 'active' ? 'opacity-60' : ''}`}>
                <Monogram name={s.name} category={s.category} />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="truncate font-semibold">{s.name}
                    {s.status !== 'active' && <span className="ml-2 rounded bg-sunken px-1.5 py-0.5 text-xs font-medium text-mute">{t(`status.${s.status}`)}</span>}
                    {showProfile && <span className="ml-2 rounded bg-sunken px-1.5 py-0.5 text-xs font-medium text-mute">{profileName(s.profileId)}</span>}
                  </p>
                  <p className="truncate text-sm text-mute">
                    {!income && <>{cats.labelOf(s.category)} · </>}{freqLabel(s)}
                    {s.status === 'active' && (next ? ` · ${t('subs.charge', { date: dateLong(next) })}` : ` · ${t('subs.finished')}`)}
                    {left !== null && left > 0 && ` · ${t('subs.remaining', { n: left })}`}
                  </p>
                </div>
                <div className="text-right"><p className="font-semibold">{money(s.amount, s.currency)}</p><p className="text-sm text-mute">{t('subs.perMonth', { amount: money(monthlyCost(s), s.currency) })}</p></div>
                <div className="flex">
                  <IconBtn label={t('subs.edit', { name: s.name })} onClick={() => setForm({ open: true, editing: s })}><Pencil className="size-4" aria-hidden="true" /></IconBtn>
                  {s.status === 'active'
                    ? <IconBtn label={t('subs.pause', { name: s.name })} onClick={() => setStatus(s, 'inactive', t('subs.paused', { name: s.name }))}><Pause className="size-4" aria-hidden="true" /></IconBtn>
                    : <IconBtn label={t('subs.activate', { name: s.name })} onClick={() => setStatus(s, 'active', t('subs.activated', { name: s.name }))}><Play className="size-4" aria-hidden="true" /></IconBtn>}
                  {s.status !== 'cancelled' && <IconBtn label={t('subs.cancelMark', { name: s.name })} onClick={() => setStatus(s, 'cancelled', t('subs.cancelled', { name: s.name }))}><Ban className="size-4" aria-hidden="true" /></IconBtn>}
                  <IconBtn label={t('subs.delete', { name: s.name })} onClick={() => setToDelete(s)}><Trash2 className="size-4" aria-hidden="true" /></IconBtn>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <SubscriptionForm open={form.open} editing={form.editing} kind={kind} onClose={() => setForm({ open: false, editing: null })}
        onSave={(s) => { save(s); setForm({ open: false, editing: null }); notify(form.editing ? t('subs.updated', { name: s.name }) : t('dash.added', { name: s.name })) }} />
      <Confirm open={!!toDelete} title={income ? t('inc.confirmTitle') : t('subs.confirmTitle')} text={t(income ? 'inc.confirmText' : 'subs.confirmText', { name: toDelete?.name ?? '' })} action={t('subs.confirmAction')}
        onConfirm={() => { if (toDelete) { del(toDelete.id); notify(t('subs.deleted', { name: toDelete.name })) } }} onClose={() => setToDelete(null)} />
    </div>
  )
}
