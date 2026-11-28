import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Subscription } from '@/types'
import { localRepository as repo, settingsStore, type Settings } from '@/services/repository'
import { buildDemoData } from '@/data/seed'

interface Toast { id: number; text: string; tone: 'ok' | 'error' }
interface Ctx {
  subs: Subscription[]; loading: boolean; settings: Settings; toasts: Toast[]
  upsert: (s: Subscription) => void
  remove: (id: string) => void
  loadDemo: () => void
  clearAll: () => void
  setSettings: (p: Partial<Settings>) => void
  notify: (text: string, tone?: Toast['tone']) => void
}
const AppCtx = createContext<Ctx | null>(null)
export const useApp = () => {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp fuera de AppProvider')
  return c
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [subs, setSubs] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [settings, setSettingsState] = useState<Settings>(settingsStore.load)
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    repo.list().then((items) => {
      if (!settings.demoSeeded) {
        const demo = buildDemoData()
        setSubs(demo); void repo.saveAll(demo)
        setSettingsState((s) => { const n = { ...s, demoSeeded: true }; settingsStore.save(n); return n })
      } else setSubs(items)
      setLoading(false)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#161817' : '#f7f7f5')
  }, [settings.theme])

  const commit = useCallback((next: Subscription[]) => { setSubs(next); void repo.saveAll(next) }, [])
  const notify = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const value = useMemo<Ctx>(() => ({
    subs, loading, settings, toasts, notify,
    upsert: (s) => commit(subs.some((x) => x.id === s.id) ? subs.map((x) => (x.id === s.id ? s : x)) : [...subs, s]),
    remove: (id) => commit(subs.filter((x) => x.id !== id)),
    loadDemo: () => commit(buildDemoData()),
    clearAll: () => commit([]),
    setSettings: (p) => setSettingsState((s) => { const n = { ...s, ...p }; settingsStore.save(n); return n }),
  }), [subs, loading, settings, toasts, notify, commit])

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
