import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Plus, Repeat2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useCategories } from '@/hooks/useCategories'
import { addDays, todayISO } from '@/utils/dates'
import { balance, isCounted, monthlyCost, monthlySeries, paymentsBetween, totalMonthly, totalYearly } from '@/utils/finance'
import { useI18n } from '@/hooks/useI18n'
import { Button, EmptyState, Monogram } from '@/components/ui'
import SubscriptionForm from '@/components/SubscriptionForm'

export default function Dashboard() {
  const { subs, incomes, loading, settings, setSettings, upsert, notify } = useApp()
  const cats = useCategories()
  const { t, fmt } = useI18n()
  const { money, dateLong, daysLabel, monthShort } = fmt
  const [adding, setAdding] = useState(false)
  const cur = settings.currency
  const today = todayISO()
  const bal = balance(incomes, subs, settings.period, today)

  const d = useMemo(() => {
    const active = subs.filter((s) => isCounted(s, today))
    const upcoming = paymentsBetween(subs, today, addDays(today, 30))
    const months = monthlySeries(subs, today, 12).map((m) => ({ label: monthShort(m.start), total: m.total }))
    const byCat = cats.list.map((c) => ({
      ...c, value: active.filter((s) => s.category === c.id).reduce((t, s) => t + monthlyCost(s), 0),
    })).filter((c) => c.value > 0)
    const top = [...active].sort((a, b) => monthlyCost(b) - monthlyCost(a)).slice(0, 4)
    return { active, upcoming, months, byCat, top }
  }, [subs, today, t, fmt, cats])

  if (loading) return <p role="status" className="text-mute">{t('common.loading')}</p>
  const next = d.upcoming[0]

  return (
    <div className="grid gap-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t('dash.title')}</h1>
          <p className="mt-1 text-mute">{t('dash.subtitle')}</p>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)}><Plus className="size-4" aria-hidden="true" />{t('common.add')}</Button>
      </div>

      {subs.length === 0 ? (
        <EmptyState icon={<Repeat2 className="size-8" aria-hidden="true" />} title={t('dash.emptyTitle')} text={t('dash.emptyText')}>
          <Button variant="primary" onClick={() => setAdding(true)}>{t('form.add')}</Button>
        </EmptyState>
      ) : (
        <>
          <section aria-label={t('dash.kpis')} className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 lg:grid-cols-5">
            <Stat label={t('dash.monthly')} value={money(totalMonthly(subs), cur)} big />
            <Stat label={t('dash.yearly')} value={money(totalYearly(subs), cur)} />
            <Stat label={t('dash.active')} value={String(d.active.length)} />
            <Stat label={t('dash.next')} value={next ? next.name : t('dash.none')} sub={next ? `${dateLong(next.date)} · ${money(next.amount, next.currency)}` : undefined} />
            <Stat label={t('dash.next30')} value={money(d.upcoming.reduce((t, p) => t + p.amount, 0), cur)} sub={t('dash.payments', { n: d.upcoming.length })} />
          </section>

          <section aria-labelledby="h-bal">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="h-bal" className="font-semibold">{t('bal.title')}</h2>
              <div role="group" aria-label={t('bal.period')} className="inline-flex rounded-lg border border-line p-1">
                {(['month', 'year'] as const).map((p) => (
                  <button key={p} type="button" aria-pressed={settings.period === p} onClick={() => setSettings({ period: p })}
                    className={`min-h-9 rounded-md px-3 text-sm font-medium transition-colors ${settings.period === p ? 'bg-accent text-accent-ink' : 'text-mute hover:text-ink'}`}>{t(p === 'month' ? 'bal.month' : 'bal.year')}</button>
                ))}
              </div>
            </div>
            {incomes.length === 0 ? (
              <p className="text-sm text-mute">{t('bal.hint')} <Link to="/ingresos" className="font-medium text-accent hover:underline">{t('bal.addIncome')}</Link></p>
            ) : (
              <dl className="grid grid-cols-3 gap-4">
                <div><dt className="text-sm text-mute">{t('bal.income')}</dt><dd className="mt-1 text-lg font-bold tracking-tight md:text-xl">{money(bal.income, cur)}</dd></div>
                <div><dt className="text-sm text-mute">{t('bal.spend')}</dt><dd className="mt-1 text-lg font-bold tracking-tight md:text-xl">{money(bal.spend, cur)}</dd></div>
                <div><dt className="text-sm text-mute">{t('bal.profit')}</dt><dd className={`mt-1 text-lg font-bold tracking-tight md:text-xl ${bal.profit < 0 ? 'text-danger' : 'text-accent'}`}>{money(bal.profit, cur)}</dd></div>
              </dl>
            )}
          </section>

          <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
            <section aria-labelledby="h-evo">
              <h2 id="h-evo" className="mb-3 font-semibold">{t('dash.chartMonth')}</h2>
              <div className="h-56" role="img" aria-label={t('dash.chartMonthAria')}>
                <ResponsiveContainer>
                  <BarChart data={d.months} margin={{ left: -12, right: 4 }}>
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} className="fill-mute" />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} className="fill-mute" />
                    <Tooltip cursor={{ fill: 'rgba(128,128,128,.12)' }} formatter={(v) => money(Number(v), cur)} contentStyle={{ borderRadius: 8, border: '1px solid rgb(var(--line))', background: 'rgb(var(--surface))' }} />
                    <Bar dataKey="total" name={t('chart.spend')} radius={[4, 4, 0, 0]} className="fill-accent" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section aria-labelledby="h-cat">
              <h2 id="h-cat" className="mb-3 font-semibold">{t('dash.byCat')}</h2>
              <div className="flex items-center gap-4">
                <div className="size-36 shrink-0" role="img" aria-label={t('dash.pieAria')}>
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
                <h2 id="h-up" className="font-semibold">{t('dash.upcoming')}</h2>
                <Link to="/pagos" className="text-sm font-medium text-accent hover:underline">{t('dash.seeAll')}</Link>
              </div>
              {d.upcoming.length === 0 ? <p className="py-4 text-sm text-mute">{t('dash.noUpcoming')}</p> : (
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
              <h2 id="h-top" className="mb-2 font-semibold">{t('dash.top')}</h2>
              <ul className="divide-y divide-line">
                {d.top.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <Monogram name={s.name} category={s.category} />
                    <div className="min-w-0 flex-1"><p className="truncate font-medium">{s.name}</p><p className="text-sm text-mute">{cats.labelOf(s.category)}</p></div>
                    <span className="font-semibold">{money(monthlyCost(s), s.currency)}<span className="font-normal text-mute">{t('dash.perMonth')}</span></span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
      <SubscriptionForm open={adding} editing={null} kind="expense" onClose={() => setAdding(false)}
        onSave={(s) => { upsert(s); setAdding(false); notify(t('dash.added', { name: s.name })) }} />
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
