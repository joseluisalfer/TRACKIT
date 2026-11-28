import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Ban, Pause, Pencil, Play, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { CATEGORIES, STATUSES, categoryOf, freqOf } from '@/data/constants'
import type { Subscription } from '@/types'
import { todayISO } from '@/utils/dates'
import { monthlyEquivalent, nextCharge } from '@/utils/finance'
import { dateLong, money } from '@/utils/format'
import { Button, Confirm, EmptyState, Monogram, inputCls } from '@/components/ui'
import SubscriptionForm from '@/components/SubscriptionForm'

export default function Subscriptions() {
  const { subs, settings, upsert, remove, notify } = useApp()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState<{ open: boolean; editing: Subscription | null }>({ open: false, editing: null })
  const [toDelete, setToDelete] = useState<Subscription | null>(null)
  const q = params.get('q') ?? '', cat = params.get('cat') ?? '', st = params.get('estado') ?? '', sort = params.get('orden') ?? 'cobro'
  const today = todayISO()
  const setP = (k: string, v: string) => setParams((p) => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true })

  const rows = useMemo(() => {
    const list = subs
      .filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase()) && (!cat || s.category === cat) && (!st || s.status === st))
      .map((s) => ({ s, next: nextCharge(s, today) }))
    list.sort(sort === 'precio'
      ? (a, b) => monthlyEquivalent(b.s.amount, b.s.frequency) - monthlyEquivalent(a.s.amount, a.s.frequency)
      : (a, b) => a.next.localeCompare(b.next))
    return list
  }, [subs, q, cat, st, sort, today])

  const setStatus = (s: Subscription, status: Subscription['status'], msg: string) => { upsert({ ...s, status }); notify(msg) }

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold tracking-tight md:text-3xl">Suscripciones</h1><p className="mt-1 text-mute">{subs.length} servicios registrados.</p></div>
        <Button variant="primary" onClick={() => setForm({ open: true, editing: null })}><Plus className="size-4" aria-hidden="true" />Añadir</Button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-mute" aria-hidden="true" />
          <input type="search" name="q" aria-label="Buscar servicio" autoComplete="off" spellCheck={false} placeholder="Buscar servicio…" value={q} onChange={(e) => setP('q', e.target.value)} className={`${inputCls} pl-9`} />
        </div>
        <select aria-label="Categoría" value={cat} onChange={(e) => setP('cat', e.target.value)} className={inputCls}><option value="">Todas las categorías</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select aria-label="Estado" value={st} onChange={(e) => setP('estado', e.target.value)} className={inputCls}><option value="">Todos los estados</option>{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
        <select aria-label="Ordenar" value={sort} onChange={(e) => setP('orden', e.target.value)} className={inputCls}><option value="cobro">Próximo cobro</option><option value="precio">Precio (mayor)</option></select>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={<Search className="size-8" aria-hidden="true" />} title={subs.length ? 'Sin resultados' : 'Aún no hay suscripciones'} text={subs.length ? 'Prueba con otra búsqueda o quita algún filtro.' : 'Añade tu primera suscripción para empezar.'} />
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map(({ s, next }) => (
            <li key={s.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 ${s.status !== 'active' ? 'opacity-60' : ''}`}>
              <Monogram name={s.name} category={s.category} />
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-semibold">{s.name}{s.status !== 'active' && <span className="ml-2 rounded bg-sunken px-1.5 py-0.5 text-xs font-medium text-mute">{STATUSES.find((x) => x.id === s.status)!.label}</span>}</p>
                <p className="truncate text-sm text-mute">{categoryOf(s.category).label} · {freqOf(s.frequency).label}{s.status === 'active' && ` · cobro ${dateLong(next)}`}</p>
              </div>
              <div className="text-right"><p className="font-semibold">{money(s.amount, s.currency)}</p><p className="text-sm text-mute">{money(monthlyEquivalent(s.amount, s.frequency), s.currency)}/mes</p></div>
              <div className="flex">
                <IconBtn label={`Editar ${s.name}`} onClick={() => setForm({ open: true, editing: s })}><Pencil className="size-4" aria-hidden="true" /></IconBtn>
                {s.status === 'active'
                  ? <IconBtn label={`Pausar ${s.name}`} onClick={() => setStatus(s, 'inactive', `${s.name} pausada`)}><Pause className="size-4" aria-hidden="true" /></IconBtn>
                  : <IconBtn label={`Activar ${s.name}`} onClick={() => setStatus(s, 'active', `${s.name} activada`)}><Play className="size-4" aria-hidden="true" /></IconBtn>}
                {s.status !== 'cancelled' && <IconBtn label={`Marcar ${s.name} como cancelada`} onClick={() => setStatus(s, 'cancelled', `${s.name} cancelada`)}><Ban className="size-4" aria-hidden="true" /></IconBtn>}
                <IconBtn label={`Eliminar ${s.name}`} onClick={() => setToDelete(s)}><Trash2 className="size-4" aria-hidden="true" /></IconBtn>
              </div>
            </li>
          ))}
        </ul>
      )}

      <SubscriptionForm open={form.open} editing={form.editing} currency={settings.currency} onClose={() => setForm({ open: false, editing: null })}
        onSave={(s) => { upsert(s); setForm({ open: false, editing: null }); notify(form.editing ? `${s.name} actualizada` : `${s.name} añadida`) }} />
      <Confirm open={!!toDelete} title="¿Eliminar suscripción?" text={`Se borrará ${toDelete?.name ?? ''} y dejará de contar en tus gastos. Esta acción no se puede deshacer.`} action="Eliminar"
        onConfirm={() => { if (toDelete) { remove(toDelete.id); notify(`${toDelete.name} eliminada`) } }} onClose={() => setToDelete(null)} />
    </div>
  )
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-10 place-items-center rounded-lg text-mute transition-colors hover:bg-sunken hover:text-ink">{children}</button>
}
