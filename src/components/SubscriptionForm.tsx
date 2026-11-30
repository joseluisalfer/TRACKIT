import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Category, CycleUnit, Frequency, Status, Subscription } from '@/types'
import { CURRENCIES, CYCLE_UNITS, FREQUENCIES, STATUSES } from '@/data/constants'
import { useApp } from '@/context/AppContext'
import { useCategories } from '@/hooks/useCategories'
import { useI18n } from '@/hooks/useI18n'
import type { TKey } from '@/i18n'
import { parseISO, todayISO } from '@/utils/dates'
import { uid } from '@/utils/id'
import { Button, Dialog, Field, inputCls } from './ui'

export type Kind = 'expense' | 'income'
interface Draft {
  name: string; amount: string; currency: string; frequency: Frequency; interval: string; unit: CycleUnit; payments: string
  date: string; category: Category; status: Status; notes: string; profileId: string
}
const blank = (currency: string, profileId: string): Draft => ({
  name: '', amount: '', currency, frequency: 'monthly', interval: '2', unit: 'months', payments: '', date: todayISO(),
  category: 'other', status: 'active', notes: '', profileId,
})
const toDraft = (s: Subscription): Draft => ({
  name: s.name, amount: String(s.amount), currency: s.currency, frequency: s.frequency, interval: String(s.interval ?? 2), unit: s.unit ?? 'months',
  payments: s.totalPayments ? String(s.totalPayments) : '', date: s.nextChargeDate, category: s.category, status: s.status, notes: s.notes ?? '', profileId: s.profileId,
})
type Errors = Partial<Record<'name' | 'amount' | 'interval' | 'payments' | 'date', TKey>>
const isPosInt = (v: string) => /^\d+$/.test(v.trim()) && Number(v) > 0

export function validate(d: Draft): Errors {
  const e: Errors = {}
  if (!d.name.trim()) e.name = 'err.name'
  const n = Number(d.amount.replace(',', '.'))
  if (!d.amount.trim() || !Number.isFinite(n) || n <= 0) e.amount = 'err.amount'
  if (d.frequency === 'custom' && !isPosInt(d.interval)) e.interval = 'err.interval'
  if (d.payments.trim() && !isPosInt(d.payments)) e.payments = 'err.payments'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || Number.isNaN(parseISO(d.date).getTime())) e.date = 'err.date'
  return e
}

export default function SubscriptionForm({ open, editing, kind, onClose, onSave }: {
  open: boolean; editing: Subscription | null; kind: Kind; onClose: () => void; onSave: (s: Subscription) => void
}) {
  const { t } = useI18n()
  const cats = useCategories()
  const { settings, profiles, activeProfile } = useApp()
  const income = kind === 'income'
  const defaultProfile = activeProfile === 'all' ? profiles[0].id : activeProfile
  const [d, setD] = useState<Draft>(blank(settings.currency, defaultProfile))
  const [errors, setErrors] = useState<Errors>({})
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => { if (open) { setD(editing ? toDraft(editing) : blank(settings.currency, defaultProfile)); setErrors({}) } }, [open, editing]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }))

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const err = validate(d)
    setErrors(err)
    const first = (['name', 'amount', 'interval', 'payments', 'date'] as const).find((k) => k in err)
    if (first) { formRef.current?.querySelector<HTMLElement>(`#f-${first}`)?.focus(); return }
    const custom = d.frequency === 'custom'
    onSave({
      id: editing?.id ?? uid(), profileId: d.profileId, name: d.name.trim(), amount: Number(d.amount.replace(',', '.')), currency: d.currency,
      frequency: d.frequency, interval: custom ? Number(d.interval) : undefined, unit: custom ? d.unit : undefined,
      totalPayments: d.payments.trim() ? Number(d.payments) : undefined,
      nextChargeDate: d.date, billingDay: parseISO(d.date).getUTCDate(), category: income ? 'other' : d.category, status: d.status,
      notes: d.notes.trim() || undefined, createdAt: editing?.createdAt ?? todayISO(),
    })
  }
  const inv = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `f-${k}-err` : undefined })
  const err = (k: keyof Errors) => (errors[k] ? t(errors[k]!) : undefined)

  return (
    <Dialog open={open} title={income ? (editing ? t('form.incEdit') : t('form.incNew')) : (editing ? t('form.editTitle') : t('form.newTitle'))} onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4">
        <Field id="f-name" label={income ? t('form.source') : t('form.service')} error={err('name')}>
          <input id="f-name" name="name" autoComplete="off" spellCheck={false} placeholder={income ? t('form.sourcePh') : t('form.servicePh')} value={d.name} onChange={(e) => set('name', e.target.value)} className={inputCls} {...inv('name')} />
        </Field>
        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <Field id="f-amount" label={t('form.amount')} error={err('amount')}>
            <input id="f-amount" name="amount" inputMode="decimal" autoComplete="off" placeholder={t('form.amountPh')} value={d.amount} onChange={(e) => set('amount', e.target.value)} className={inputCls} {...inv('amount')} />
          </Field>
          <Field id="f-currency" label={t('form.currency')}>
            <select id="f-currency" value={d.currency} onChange={(e) => set('currency', e.target.value)} className={inputCls}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="f-frequency" label={t('form.frequency')}>
            <select id="f-frequency" value={d.frequency} onChange={(e) => set('frequency', e.target.value as Frequency)} className={inputCls}>{FREQUENCIES.map((f) => <option key={f.id} value={f.id}>{t(`freq.${f.id}`)}</option>)}</select>
          </Field>
          <Field id="f-date" label={t('form.date')} error={err('date')}>
            <input id="f-date" type="date" value={d.date} onChange={(e) => set('date', e.target.value)} className={inputCls} {...inv('date')} />
          </Field>
        </div>
        {d.frequency === 'custom' && (
          <div className="grid grid-cols-[6rem_1fr] gap-3">
            <Field id="f-interval" label={t('form.interval')} error={err('interval')}>
              <input id="f-interval" inputMode="numeric" autoComplete="off" value={d.interval} onChange={(e) => set('interval', e.target.value)} className={inputCls} {...inv('interval')} />
            </Field>
            <Field id="f-unit" label={t('form.unit')}>
              <select id="f-unit" value={d.unit} onChange={(e) => set('unit', e.target.value as CycleUnit)} className={inputCls}>{CYCLE_UNITS.map((u) => <option key={u} value={u}>{t(`unit.${u}`)}</option>)}</select>
            </Field>
          </div>
        )}
        <Field id="f-payments" label={t('form.payments')} error={err('payments')}>
          <input id="f-payments" inputMode="numeric" autoComplete="off" value={d.payments} onChange={(e) => set('payments', e.target.value)} className={inputCls} {...inv('payments')} />
          <p className="mt-1 text-sm text-mute">{t('form.paymentsHelp')}</p>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          {!income && (
            <Field id="f-category" label={t('form.category')}>
              <select id="f-category" value={d.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>{cats.list.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            </Field>
          )}
          <Field id="f-status" label={t('form.status')}>
            <select id="f-status" value={d.status} onChange={(e) => set('status', e.target.value as Status)} className={inputCls}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{t(`status.${s.id}`)}</option>)}</select>
          </Field>
          {profiles.length > 1 && (
            <Field id="f-profile" label={t('form.profile')}>
              <select id="f-profile" value={d.profileId} onChange={(e) => set('profileId', e.target.value)} className={inputCls}>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            </Field>
          )}
        </div>
        <Field id="f-notes" label={t('form.notes')}>
          <textarea id="f-notes" rows={2} autoComplete="off" value={d.notes} onChange={(e) => set('notes', e.target.value)} className={`${inputCls} py-2`} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit">{editing ? t('form.save') : income ? t('form.incAdd') : t('form.add')}</Button>
        </div>
      </form>
    </Dialog>
  )
}
