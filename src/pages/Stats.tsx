import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BarChart3 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useCategories } from '@/hooks/useCategories'
import { addMonths, todayISO } from '@/utils/dates'
import { isCounted, monthlyCost, monthlySeries, totalMonthly, totalYearly } from '@/utils/finance'
import { useI18n } from '@/hooks/useI18n'
import { EmptyState, inputCls } from '@/components/ui'

const tip = { borderRadius: 8, border: '1px solid rgb(var(--line))', background: 'rgb(var(--surface))' }
const axis = { fontSize: 12 }

export default function Stats() {
  const { subs, incomes, settings } = useApp()
  const cats = useCategories()
  const { t, fmt } = useI18n()
  const { money, monthShort } = fmt
  const cur = settings.currency, today = todayISO()
  const [a, setA] = useState(0), [b, setB] = useState(1)

  const d = useMemo(() => {
    const series = monthlySeries(subs, today, 12)
    const months = series.map((m, i) => ({ i, label: `${monthShort(m.start)} ${m.start.slice(2, 4)}`, total: m.total }))
    const active = subs.filter((s) => isCounted(s, today))
    const perService = [...active].map((s) => ({ name: s.name, value: Math.round(monthlyCost(s) * 100) / 100, color: cats.colorOf(s.category) }))
      .sort((x, y) => y.value - x.value)
    const byCat = cats.list.map((c) => ({ ...c, value: active.filter((s) => s.category === c.id).reduce((t, s) => t + monthlyCost(s), 0) })).filter((c) => c.value > 0)
    // Registro real por mes de alta (acumulado), sin inventar histórico.
    const first = `${today.slice(0, 7)}-01`
    const count = Array.from({ length: 6 }, (_, k) => {
      const start = addMonths(first, k - 5, 1), end = addMonths(start, 1, 1)
      return { label: monthShort(start), total: subs.filter((s) => s.createdAt < end).length }
    })
    const inc = monthlySeries(incomes, today, 12)
    const flow = months.map((m, k) => ({ label: m.label, income: inc[k].total, spend: m.total }))
    return { months, perService, byCat, count, flow }
  }, [subs, incomes, today, t, fmt, cats])

  if (subs.length === 0) return <div className="grid gap-6"><h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t('stats.title')}</h1><EmptyState icon={<BarChart3 className="size-8" aria-hidden="true" />} title={t('stats.emptyTitle')} text={t('stats.emptyText')} /></div>

  const ma = d.months[a], mb = d.months[b], diff = mb.total - ma.total
  const catTotal = d.byCat.reduce((t, c) => t + c.value, 0)

  return (
    <div className="grid gap-10">
      <div><h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t('stats.title')}</h1><p className="mt-1 text-mute">{t('stats.subtitle', { monthly: money(totalMonthly(subs), cur), yearly: money(totalYearly(subs), cur) })}</p></div>

      <section aria-labelledby="e-mes">
        <h2 id="e-mes" className="mb-3 font-semibold">{t('stats.chartMonth')}</h2>
        <div className="h-60" role="img" aria-label={t('stats.chartMonthAria')}>
          <ResponsiveContainer><BarChart data={d.months} margin={{ left: -12, right: 4 }}>
            <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axis} className="fill-mute" interval="preserveStartEnd" />
            <YAxis tickLine={false} axisLine={false} tick={axis} width={44} className="fill-mute" />
            <Tooltip cursor={{ fill: 'rgba(128,128,128,.12)' }} formatter={(v) => money(Number(v), cur)} contentStyle={tip} />
            <Bar dataKey="total" name={t('chart.spend')} radius={[4, 4, 0, 0]} className="fill-accent" />
          </BarChart></ResponsiveContainer>
        </div>
      </section>

      {incomes.length > 0 && (
        <section aria-labelledby="e-flow">
          <h2 id="e-flow" className="mb-3 font-semibold">{t('stats.incomeVsSpend')}</h2>
          <div className="h-60" role="img" aria-label={t('stats.incomeVsSpendAria')}>
            <ResponsiveContainer><BarChart data={d.flow} margin={{ left: -12, right: 4 }}>
              <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axis} className="fill-mute" interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} tick={axis} width={44} className="fill-mute" />
              <Tooltip cursor={{ fill: 'rgba(128,128,128,.12)' }} formatter={(v) => money(Number(v), cur)} contentStyle={tip} /><Legend />
              <Bar dataKey="income" name={t('stats.income')} radius={[4, 4, 0, 0]} className="fill-accent" />
              <Bar dataKey="spend" name={t('stats.spend')} radius={[4, 4, 0, 0]} className="fill-mute" />
            </BarChart></ResponsiveContainer>
          </div>
        </section>
      )}

      <section aria-labelledby="e-comp" className="grid gap-3">
        <h2 id="e-comp" className="font-semibold">{t('stats.compare')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {([[t('stats.monthA'), a, setA], [t('stats.monthB'), b, setB]] as const).map(([l, v, set]) => (
            <div key={l}><label htmlFor={`cmp-${l}`} className="mb-1.5 block text-sm font-medium">{l}</label>
              <select id={`cmp-${l}`} value={v} onChange={(e) => set(Number(e.target.value))} className={inputCls}>{d.months.map((m) => <option key={m.i} value={m.i}>{m.label}</option>)}</select></div>
          ))}
        </div>
        <p aria-live="polite" className="text-sm">{ma.label}: <strong>{money(ma.total, cur)}</strong> · {mb.label}: <strong>{money(mb.total, cur)}</strong> · {t('stats.diff')}: <strong className={diff > 0 ? 'text-warn' : ''}>{diff > 0 ? '+' : ''}{money(diff, cur)}</strong></p>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="e-cat">
          <h2 id="e-cat" className="mb-3 font-semibold">{t('stats.byCat')}</h2>
          <ul className="grid gap-3">{d.byCat.map((c) => (
            <li key={c.id}><div className="mb-1 flex justify-between text-sm"><span>{c.label}</span><span className="text-mute">{t('stats.catLine', { amount: money(c.value, cur), pct: Math.round((c.value / catTotal) * 100) })}</span></div>
              <div className="h-2 rounded-full bg-sunken"><div className="h-2 rounded-full" style={{ width: `${(c.value / catTotal) * 100}%`, background: c.color }} /></div></li>
          ))}</ul>
        </section>
        <section aria-labelledby="e-srv">
          <h2 id="e-srv" className="mb-3 font-semibold">{t('stats.perService')}</h2>
          <div style={{ height: Math.max(160, d.perService.length * 34) }} role="img" aria-label={t('stats.perServiceAria')}>
            <ResponsiveContainer><BarChart data={d.perService} layout="vertical" margin={{ left: 0, right: 12 }}>
              <XAxis type="number" hide /><YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} tick={axis} className="fill-ink" />
              <Tooltip cursor={{ fill: 'rgba(128,128,128,.12)' }} formatter={(v) => money(Number(v), cur)} contentStyle={tip} />
              <Bar dataKey="value" name={t('stats.perMonthShort')} radius={[0, 4, 4, 0]}>{d.perService.map((s) => <Cell key={s.name} fill={s.color} />)}</Bar>
            </BarChart></ResponsiveContainer>
          </div>
        </section>
      </div>

      <section aria-labelledby="e-n">
        <h2 id="e-n" className="mb-3 font-semibold">{t('stats.countTitle')}</h2>
        <div className="h-40" role="img" aria-label={t('stats.countAria')}>
          <ResponsiveContainer><LineChart data={d.count} margin={{ left: -20, right: 8 }}>
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axis} className="fill-mute" /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axis} className="fill-mute" />
            <Tooltip contentStyle={tip} /><Legend />
            <Line type="monotone" dataKey="total" name={t('stats.registered')} strokeWidth={2.5} dot={{ r: 3 }} className="stroke-accent" stroke="rgb(var(--accent))" />
          </LineChart></ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
