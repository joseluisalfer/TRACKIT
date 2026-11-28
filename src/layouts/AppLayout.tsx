import { NavLink, Outlet } from 'react-router-dom'
import { CalendarClock, ChartNoAxesColumn, LayoutDashboard, Repeat2, Settings } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import UpdatePrompt from '@/components/UpdatePrompt'

const NAV: { to: string; label: string; short?: string; icon: typeof Settings; end?: boolean }[] = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/suscripciones', label: 'Suscripciones', short: 'Suscrip.', icon: Repeat2 },
  { to: '/pagos', label: 'Próximos pagos', short: 'Pagos', icon: CalendarClock },
  { to: '/estadisticas', label: 'Estadísticas', icon: ChartNoAxesColumn },
  { to: '/configuracion', label: 'Configuración', short: 'Ajustes', icon: Settings },
]
const link = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-sunken text-ink' : 'text-mute hover:text-ink'}`

export default function AppLayout() {
  const { toasts } = useApp()
  return (
    <div className="min-h-dvh pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:grid md:grid-cols-[15rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">Saltar al contenido</a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line px-3 py-6 md:flex">
        <div className="mb-8 flex items-center gap-2 px-3">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg bg-accent text-accent-ink"><Repeat2 className="size-4" /></span>
          <span className="text-lg font-bold tracking-tight">TRACKIT</span>
        </div>
        <nav aria-label="Principal" className="grid gap-1">
          {NAV.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end} className={link}><I className="size-5" aria-hidden="true" />{label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        <header className="flex items-center gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-md bg-accent text-accent-ink"><Repeat2 className="size-4" /></span>
          <span className="font-bold tracking-tight">TRACKIT</span>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl px-4 py-6 md:px-10 md:py-10">
          <Outlet />
        </main>
      </div>
      <nav aria-label="Principal móvil" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:hidden">
        {NAV.map(({ to, label, short, icon: I, end }) => (
          <NavLink key={to} to={to} end={end} aria-label={label}
            className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? 'text-accent' : 'text-mute'}`}>
            <I className="size-5" aria-hidden="true" />{short ?? label}
          </NavLink>
        ))}
      </nav>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 grid justify-center gap-2 px-4 md:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`rise rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg ${t.tone === 'error' ? 'bg-danger text-white' : 'bg-ink text-bg'}`}>{t.text}</div>
        ))}
      </div>
      <UpdatePrompt />
    </div>
  )
}
