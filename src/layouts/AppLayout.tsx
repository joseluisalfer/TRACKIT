import { NavLink, Outlet } from 'react-router-dom'
import { CalendarClock, ChartNoAxesColumn, LayoutDashboard, Repeat2, Settings, Wallet } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import UpdatePrompt from '@/components/UpdatePrompt'
import ProfileSwitcher from '@/components/ProfileSwitcher'
import Logo from '@/components/Logo'
import { useI18n } from '@/hooks/useI18n'
import { useReminders } from '@/hooks/useReminders'
import type { TKey } from '@/i18n'

interface NavItem { to: string; label: TKey; short?: TKey; icon: typeof Settings; end?: boolean; mobile?: boolean }
const NAV: NavItem[] = [
  { to: '/', label: 'nav.summary', icon: LayoutDashboard, end: true },
  { to: '/suscripciones', label: 'nav.subs', short: 'nav.subsShort', icon: Repeat2 },
  { to: '/ingresos', label: 'nav.income', short: 'nav.incomeShort', icon: Wallet },
  { to: '/pagos', label: 'nav.payments', short: 'nav.paymentsShort', icon: CalendarClock },
  { to: '/estadisticas', label: 'nav.stats', icon: ChartNoAxesColumn },
  { to: '/configuracion', label: 'nav.settings', short: 'nav.settingsShort', icon: Settings, mobile: false },   // en móvil: engranaje de la cabecera
]
const link = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-sunken text-ink' : 'text-mute hover:text-ink'}`

export default function AppLayout() {
  const { toasts } = useApp()
  const { t } = useI18n()
  useReminders()
  return (
    <div className="min-h-dvh pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:grid md:grid-cols-[15rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">{t('nav.skip')}</a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line px-3 py-6 md:flex">
        <div className="mb-6 flex items-center gap-2 px-3"><Logo /><span className="text-lg font-bold tracking-tight">TRACKIT</span></div>
        <div className="mb-4 grid px-1"><ProfileSwitcher /></div>
        <nav aria-label={t('nav.main')} className="grid gap-1">
          {NAV.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end} className={link}><I className="size-5" aria-hidden="true" />{t(label)}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 pb-[calc(4.5rem+var(--safe-bottom))] md:pb-0">
        <header className="flex items-center gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
          <Logo size="size-7" /><span className="font-bold tracking-tight">TRACKIT</span>
          <div className="ml-auto flex min-w-0 items-center gap-1">
            <ProfileSwitcher className="max-w-40" />
            <NavLink to="/configuracion" aria-label={t('nav.settings')} className={({ isActive }) => `grid size-10 shrink-0 place-items-center rounded-lg ${isActive ? 'bg-sunken text-ink' : 'text-mute'}`}>
              <Settings className="size-5" aria-hidden="true" />
            </NavLink>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl px-4 py-6 md:px-10 md:py-10"><Outlet /></main>
      </div>
      <nav aria-label={t('nav.mobile')} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[var(--safe-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:hidden">
        {NAV.filter((n) => n.mobile !== false).map(({ to, label, short, icon: I, end }) => (
          <NavLink key={to} to={to} end={end} aria-label={t(label)}
            className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? 'text-accent' : 'text-mute'}`}>
            <I className="size-5" aria-hidden="true" />{t(short ?? label)}
          </NavLink>
        ))}
      </nav>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+var(--safe-bottom))] z-50 grid justify-center gap-2 px-4 md:bottom-6">
        {toasts.map((x) => (
          <div key={x.id} role="status" className={`rise rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg ${x.tone === 'error' ? 'bg-danger text-white' : 'bg-ink text-bg'}`}>{x.text}</div>
        ))}
      </div>
      <UpdatePrompt />
    </div>
  )
}
