import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Category, Frequency, Status, Subscription } from '@/types'
import { CATEGORIES, CURRENCIES, FREQUENCIES, STATUSES } from '@/data/constants'
import { parseISO, todayISO } from '@/utils/dates'
import { Button, Dialog, Field, inputCls } from './ui'

interface Draft { name: string; amount: string; currency: string; frequency: Frequency; date: string; category: Category; status: Status; notes: string }
const blank = (currency: string): Draft => ({ name: '', amount: '', currency, frequency: 'monthly', date: todayISO(), category: 'other', status: 'active', notes: '' })
const toDraft = (s: Subscription): Draft => ({ name: s.name, amount: String(s.amount), currency: s.currency, frequency: s.frequency, date: s.nextChargeDate, category: s.category, status: s.status, notes: s.notes ?? '' })

export function validate(d: Draft) {
  const e: Partial<Record<'name' | 'amount' | 'date', string>> = {}
  if (!d.name.trim()) e.name = 'Escribe el nombre del servicio.'
  const n = Number(d.amount.replace(',', '.'))
  if (!d.amount.trim() || !Number.isFinite(n) || n <= 0) e.amount = 'Introduce un importe mayor que 0.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || Number.isNaN(parseISO(d.date).getTime())) e.date = 'Elige una fecha válida.'
  return e
}

export default function SubscriptionForm({ open, editing, currency, onClose, onSave }: {
  open: boolean; editing: Subscription | null; currency: string; onClose: () => void; onSave: (s: Subscription) => void
}) {
  const [d, setD] = useState<Draft>(blank(currency))
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({})
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => { if (open) { setD(editing ? toDraft(editing) : blank(currency)); setErrors({}) } }, [open, editing, currency])
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }))

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const err = validate(d)
    setErrors(err)
    if (Object.keys(err).length) {
      const first = ['name', 'amount', 'date'].find((k) => k in err)
      formRef.current?.querySelector<HTMLElement>(`#f-${first}`)?.focus()
      return
    }
    onSave({
      id: editing?.id ?? crypto.randomUUID(), name: d.name.trim(), amount: Number(d.amount.replace(',', '.')),
      currency: d.currency, frequency: d.frequency, nextChargeDate: d.date, billingDay: parseISO(d.date).getUTCDate(),
      category: d.category, status: d.status, notes: d.notes.trim() || undefined, createdAt: editing?.createdAt ?? todayISO(),
    })
  }
  const inv = (k: keyof typeof errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `f-${k}-err` : undefined })

  return (
    <Dialog open={open} title={editing ? 'Editar suscripción' : 'Nueva suscripción'} onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4">
        <Field id="f-name" label="Servicio" error={errors.name}>
          <input id="f-name" name="name" autoComplete="off" spellCheck={false} placeholder="Netflix…" value={d.name} onChange={(e) => set('name', e.target.value)} className={inputCls} {...inv('name')} />
        </Field>
        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <Field id="f-amount" label="Importe" error={errors.amount}>
            <input id="f-amount" name="amount" inputMode="decimal" autoComplete="off" placeholder="9,99…" value={d.amount} onChange={(e) => set('amount', e.target.value)} className={inputCls} {...inv('amount')} />
          </Field>
          <Field id="f-currency" label="Moneda">
            <select id="f-currency" value={d.currency} onChange={(e) => set('currency', e.target.value)} className={inputCls}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="f-frequency" label="Frecuencia">
            <select id="f-frequency" value={d.frequency} onChange={(e) => set('frequency', e.target.value as Frequency)} className={inputCls}>{FREQUENCIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
          </Field>
          <Field id="f-date" label="Próximo cobro" error={errors.date}>
            <input id="f-date" type="date" value={d.date} onChange={(e) => set('date', e.target.value)} className={inputCls} {...inv('date')} />
          </Field>
          <Field id="f-category" label="Categoría">
            <select id="f-category" value={d.category} onChange={(e) => set('category', e.target.value as Category)} className={inputCls}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
          </Field>
          <Field id="f-status" label="Estado">
            <select id="f-status" value={d.status} onChange={(e) => set('status', e.target.value as Status)} className={inputCls}>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          </Field>
        </div>
        <Field id="f-notes" label="Notas (opcional)">
          <textarea id="f-notes" rows={2} autoComplete="off" value={d.notes} onChange={(e) => set('notes', e.target.value)} className={`${inputCls} py-2`} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" type="submit">{editing ? 'Guardar cambios' : 'Añadir suscripción'}</Button>
        </div>
      </form>
    </Dialog>
  )
}
