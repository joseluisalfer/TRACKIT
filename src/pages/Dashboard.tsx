import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Plus, Repeat2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { CATEGORIES, categoryOf } from '@/data/constants'
import { addDays, todayISO } from '@/utils/dates'
import { monthlyEquivalent, monthlySeries, paymentsBetween, totalMonthly, totalYearly, isCounted } from '@/utils/finance'
import { dateLong, daysLabel, money, monthShort } from '@/utils/format'
import { Button, EmptyState, Monogram } from '@/components/ui'
import SubscriptionForm from '@/components/SubscriptionForm'

export default function Dashboard() {
  const { subs, loading, settings, upsert, notify } = useApp()
  const [adding, setAdding] = useState(false)
  const cur = settings.currency
  const today = todayISO()

  const d = useMemo(() => {
    const active = subs.filter(isCounted)
    const upcoming = paymentsBetween(subs, today, addDays(today, 30))
    const months = monthlySeries(subs, today, 12).map((m) => ({ label: monthShort(m.start), total: m.total }))
    const byCat = CATEGORIES.map((c) => ({
      ...c, value: active.filter((s) => s.category === c.id).reduce((t, s) => t + monthlyEquivalent(s.amount, s.frequency), 0),
    })).filter((c) => c.value > 0)
    const top = [...active].sort((a, b) => monthlyEquivalent(b.amount, b.frequency) - monthlyEquivalent(a.amount, a.frequency)).slice(0, 4)
    return { active, upcoming, months, byCat, top }
  }, [subs, today])

  if (loading) return <p role="status" className="text-mute">Cargando…</p>
  const next = d.upcoming[0]

  return (
    <div className="grid gap-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Resumen</h1>
          <p className="mt-1 text-mute">Todo lo que pagas de forma recurrente, en un solo sitio.</p>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)}><Plus className="size-4" aria-hidden="true" />Añadir</Button>
      </div>

      {subs.length === 0 ? (
        <EmptyState icon={<Repeat2 className="size-8" aria-hidden="true" />} title="Aún no hay suscripciones" text="Añade la primera y verás aquí cuánto gastas y cuándo se cobra.">
          <Button variant="primary" onClick={() => setAdding(true)}>Añadir suscripción</Button>
        </EmptyState>
      ) : (
        <>
          <section aria-label="Indicadores" className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 lg:grid-cols-5">
            <Stat label="Gasto mensual" value={money(totalMonthly(subs), cur)} big />
            <Stat label="Gasto anual estimado" value={money(totalYearly(subs), cur)} />
            <Stat label="Suscripciones activas" value={String(d.active.length)} />
            <Stat label="Próximo pago" value={next ? next.name : 'Ninguno'} sub={next ? `${dateLong(next.date)} · ${money(next.amount, next.currency)}` : undefined} />
            <Stat label="Próximos 30 días" value={money(d.upcoming.reduce((t, p) => t + p.amount, 0), cur)} sub={`${d.upcoming.length} cobros`} />
          </section>

          <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
            <section aria-labelledby="h-evo">
              <h2 id="h-evo" className="mb-3 font-semibold">Gasto previsto por mes</h2>
              <div className="h-56" role="img" aria-label="Gráfico de barras del gasto previsto en los próximos 12 meses">
                <ResponsiveContainer>
                  <BarChart data={d.months} margin={{ left: -12, right: 4 }}>
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} className="fill-mute" />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} className="fill-mute" />
                    <Tooltip cursor={{ fill: 'rgba(128,128,128,.12)' }} formatter={(v) => money(Number(v), cur)} contentStyle={{ borderRadius: 8, border: '1px solid rgb(var(--line))', background: 'rgb(var(--surface))' }} />
                    <Bar dataKey="total" name="Gasto" radius={[4, 4, 0, 0]} className="fill-accent" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section aria-labelledby="h-cat">
              <h2 id="h-cat" className="mb-3 font-semibold">Por categoría (al mes)</h2>
              <div className="flex items-center gap-4">
                <div className="size-36 shrink-0" role="img" aria-label="Gráfico circular por categorías">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={d.byCat} dataKey="value" nameKey="label" innerRadius={42} outerRadius={68} paddingAngle={2} stroke="none">
                        {d.byCat.map((c) => <Cell key={c.id} fill={c.color} />)}
                      </Pie>
                      <Tooltip formatter={(v) => money(Number(v), cur)} contentStyle={{ borderRadius: 8, border: '1px solid rgb(var(--line))', background: 'rgb(var(--surface))' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
                  {d.byCat.map((c) => (
                    <li key={c.id} className="flex items-center gap-2">
                      <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                      <span className="truncate">{c.label}</span>
                      <span className="ml-auto text-mute">{money(c.value, cur)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="h-up">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 id="h-up" className="font-semibold">Próximos pagos</h2>
                <Link to="/pagos" className="text-sm font-medium text-accent hover:underline">Ver todos</Link>
              </div>
              {d.upcoming.length === 0 ? <p className="py-4 text-sm text-mute">No hay cobros en los próximos 30 días.</p> : (
                <ul className="divide-y divide-line">
                  {d.upcoming.slice(0, 5).map((p) => (
                    <li key={p.subscriptionId + p.date} className="flex items-center gap-3 py-3">
                      <Monogram name={p.name} category={p.category} />
                      <div className="min-w-0 flex-1"><p className="truncate font-medium">{p.name}</p><p className={`text-sm ${p.daysLeft <= 3 ? 'font-medium text-warn' : 'text-mute'}`}>{daysLabel(p.daysLeft)} · {dateLong(p.date)}</p></div>
                      <span className="font-semibold">{money(p.amount, p.currency)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section aria-labelledby="h-top">
              <h2 id="h-top" className="mb-2 font-semibold">Las que más pesan</h2>
              <ul className="divide-y divide-line">
                {d.top.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <Monogram name={s.name} category={s.category} />
                    <div className="min-w-0 flex-1"><p className="truncate font-medium">{s.name}</p><p className="text-sm text-mute">{categoryOf(s.category).label}</p></div>
                    <span className="font-semibold">{money(monthlyEquivalent(s.amount, s.frequency), s.currency)}<span className="font-normal text-mute">/mes</span></span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
      <SubscriptionForm open={adding} editing={null} currency={cur} onClose={() => setAdding(false)}
        onSave={(s) => { upsert(s); setAdding(false); notify(`${s.name} añadida`) }} />
    </div>
  )
}

function Stat({ label, value, sub, big }: { label: string; value: string; sub?: string; big?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-mute">{label}</p>
      <p className={`mt-1 truncate font-bold tracking-tight ${big ? 'text-3xl' : 'text-xl'}`}>{value}</p>
      {sub && <p className="mt-0.5 truncate text-sm text-mute">{sub}</p>}
    </div>
  )
}
