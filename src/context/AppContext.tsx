import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AppData, CustomCategory, Income, Profile, Subscription } from '@/types'
import { DEFAULT_PROFILE_ID } from '@/data/constants'
import { translate } from '@/i18n'
import { emptyData, localRepository as repo, normalize, settingsStore, type Settings } from '@/services/repository'
import { cloudAuth, cloudConfigured, cloudStore, type CloudSnapshot, type CloudUser } from '@/services/cloud'
import { decideSync, hasItems, mergeData } from '@/services/sync'
import { uid } from '@/utils/id'

interface Toast { id: number; text: string; tone: 'ok' | 'error' }
type SyncStatus = 'idle' | 'syncing' | 'error'
const OWNER_KEY = 'trackit:owner:v1'   // cuenta a la que pertenecen los datos guardados en este dispositivo

interface CloudState {
  configured: boolean
  /** Ya se sabe si hay sesión guardada (evita parpadeos de la pantalla de acceso). */
  ready: boolean
  user: CloudUser | null
  /** Primera sincronización tras entrar: hasta entonces se muestra «Sincronizando…». */
  firstSync: boolean
  /** Se abrió el enlace de «olvidé mi contraseña» y falta elegir una nueva. */
  recovery: boolean
  status: SyncStatus; lastSync: string | null; error: string | null
  signIn: (email: string, password: string) => Promise<void>
  /** true = falta confirmar el correo */
  signUp: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
  syncNow: () => Promise<void>
}
interface Ctx {
  loading: boolean; settings: Settings; toasts: Toast[]
  profiles: Profile[]; activeProfile: string
  /** Visibles según el perfil activo */
  subs: Subscription[]; incomes: Income[]
  /** De todos los perfiles */
  allSubs: Subscription[]; allIncomes: Income[]
  customCategories: CustomCategory[]
  upsert: (s: Subscription) => void; remove: (id: string) => void
  upsertIncome: (i: Income) => void; removeIncome: (id: string) => void
  addProfile: (name: string) => Profile; renameProfile: (id: string, name: string) => void; removeProfile: (id: string) => boolean
  addCategory: (name: string, color: string) => void; updateCategory: (c: CustomCategory) => void; removeCategory: (id: string) => void
  clearAll: () => void
  setSettings: (p: Partial<Settings>) => void
  notify: (text: string, tone?: Toast['tone']) => void
  cloud: CloudState
}
const AppCtx = createContext<Ctx | null>(null)
export const useApp = () => {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp fuera de AppProvider')
  return c
}
const upsertIn = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item])

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData)
  const [loading, setLoading] = useState(true)
  const [settings, setSettingsState] = useState<Settings>(settingsStore.load)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [user, setUser] = useState<CloudUser | null>(null)
  const [ready, setReady] = useState(!cloudConfigured)
  const [firstSync, setFirstSync] = useState(false)
  const [recovery, setRecovery] = useState(() => cloudConfigured && /type=recovery/.test(window.location.hash))
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [lastSync, setLastSync] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const dataRef = useRef(data), updatedRef = useRef<string | null>(null), userRef = useRef<CloudUser | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  dataRef.current = data

  const setSettings = (p: Partial<Settings>) => setSettingsState((s) => { const n = { ...s, ...p }; settingsStore.save(n); return n })
  const notify = (text: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }

  // ---- nube -------------------------------------------------------------
  const guarded = async (fn: () => Promise<void>) => {
    setStatus('syncing'); setError(null)
    try { await fn(); setStatus('idle'); setLastSync(new Date().toISOString()) }
    catch (e) { setStatus('error'); setError(e instanceof Error ? e.message : String(e)) }
  }
  const store = (d: AppData, updatedAt: string | null) => {
    dataRef.current = d; updatedRef.current = updatedAt; setData(d)
    void repo.save({ data: d, updatedAt })
  }
  const push = async () => {
    const u = userRef.current
    if (!u || updatedRef.current === null) return   // nunca se sube lo que no se ha tocado
    await cloudStore.push(u.id, { data: dataRef.current, updatedAt: updatedRef.current })
  }
  /** Deja este dispositivo sin datos de nadie (cambio de cuenta o cierre de sesión). */
  const wipeLocal = () => {
    store(emptyData(), null)
    localStorage.removeItem(OWNER_KEY)
    setSettings({ activeProfile: DEFAULT_PROFILE_ID })
  }
  const syncNow = async () => {
    const u = userRef.current
    if (!u) return
    await guarded(async () => {
      const snap: CloudSnapshot | null = await cloudStore.pull(u.id)
      const linked = localStorage.getItem(OWNER_KEY) === u.id
      if (!linked && snap && updatedRef.current !== null && hasItems(dataRef.current)) {
        // Primera vez que estos datos locales se enlazan con la cuenta y la nube ya tiene datos: se fusionan, sin perder nada.
        store(mergeData(dataRef.current, normalize(snap.data)), new Date().toISOString())
        await push()
      } else {
        const action = decideSync(updatedRef.current, snap?.updatedAt ?? null)
        if (action === 'pull' && snap) store(normalize(snap.data), snap.updatedAt)
        else if (action === 'push') await push()
      }
      localStorage.setItem(OWNER_KEY, u.id)
    })
  }
  const syncRef = useRef(syncNow); syncRef.current = syncNow

  // ---- datos ------------------------------------------------------------
  const commit = (next: AppData) => {
    store(next, new Date().toISOString())
    if (userRef.current) { clearTimeout(timer.current); timer.current = setTimeout(() => void guarded(push), 1500) }
  }

  useEffect(() => {
    repo.load().then((env) => {
      if (env) { dataRef.current = env.data; updatedRef.current = env.updatedAt; setData(env.data) }
      setLoading(false)
    })
    if (!cloudConfigured) return
    void cloudAuth.session().then(setUser).catch(() => {}).finally(() => setReady(true))
    return cloudAuth.onChange((u, ev) => { setUser(u); if (ev === 'PASSWORD_RECOVERY') setRecovery(true) })
  }, [])

  useEffect(() => {   // al entrar: datos de otra cuenta fuera, y primera sincronización
    userRef.current = user
    if (!user) { setFirstSync(false); return }
    if (loading) return
    const owner = localStorage.getItem(OWNER_KEY)
    if (owner && owner !== user.id) wipeLocal()
    void syncRef.current().finally(() => setFirstSync(true))
  }, [user?.id, loading]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible' && userRef.current) void syncRef.current() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  useEffect(() => {   // tema: «sistema» sigue el modo claro/oscuro del dispositivo y reacciona si cambia
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = settings.themePref === 'dark' || (settings.themePref === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#161817' : '#f7f7f5')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.themePref])
  useEffect(() => {
    document.documentElement.lang = settings.language
    document.title = translate(settings.language, 'app.title')
  }, [settings.language])
  useEffect(() => {   // si el perfil activo desaparece (p. ej. tras sincronizar), vuelve al primero
    if (loading) return   // hasta cargar, los perfiles son los de por defecto y descartarían el elegido
    if (settings.activeProfile !== 'all' && !data.profiles.some((p) => p.id === settings.activeProfile)) setSettings({ activeProfile: data.profiles[0].id })
  }, [data.profiles, settings.activeProfile, loading]) // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<Ctx>(() => {
    const d = data, ap = settings.activeProfile
    const visible = <T extends { profileId: string }>(l: T[]) => (ap === 'all' ? l : l.filter((x) => x.profileId === ap))
    return {
      loading, settings, toasts, notify, setSettings, cloud: {
        configured: cloudConfigured, ready, user, firstSync, recovery, status, lastSync, error,
        signIn: (e, p) => cloudAuth.signIn(e, p),
        signUp: (e, p) => cloudAuth.signUp(e, p),
        signOut: async () => {
          clearTimeout(timer.current)
          try { await push() } catch { /* sin conexión: lo pendiente no se puede subir */ }
          await cloudAuth.signOut()
          wipeLocal(); setUser(null); userRef.current = null; setFirstSync(false)
        },
        resetPassword: (e) => cloudAuth.recover(e),
        updatePassword: async (p) => { await cloudAuth.updatePassword(p); setRecovery(false) },
        syncNow,
      },
      profiles: d.profiles, activeProfile: ap, customCategories: d.categories,
      subs: visible(d.subscriptions), incomes: visible(d.incomes), allSubs: d.subscriptions, allIncomes: d.incomes,
      upsert: (s) => commit({ ...dataRef.current, subscriptions: upsertIn(dataRef.current.subscriptions, s) }),
      remove: (id) => commit({ ...dataRef.current, subscriptions: dataRef.current.subscriptions.filter((x) => x.id !== id) }),
      upsertIncome: (i) => commit({ ...dataRef.current, incomes: upsertIn(dataRef.current.incomes, i) }),
      removeIncome: (id) => commit({ ...dataRef.current, incomes: dataRef.current.incomes.filter((x) => x.id !== id) }),
      addProfile: (name) => {
        const p = { id: `p-${uid()}`, name: name.trim() }
        commit({ ...dataRef.current, profiles: [...dataRef.current.profiles, p] })
        return p
      },
      renameProfile: (id, name) => commit({ ...dataRef.current, profiles: dataRef.current.profiles.map((p) => (p.id === id ? { ...p, name: name.trim() } : p)) }),
      removeProfile: (id) => {
        const cur = dataRef.current
        if (cur.profiles.length <= 1) return false
        const profiles = cur.profiles.filter((p) => p.id !== id)
        commit({ ...cur, profiles, subscriptions: cur.subscriptions.filter((s) => s.profileId !== id), incomes: cur.incomes.filter((s) => s.profileId !== id) })
        if (settings.activeProfile === id) setSettings({ activeProfile: profiles[0].id })
        return true
      },
      addCategory: (name, color) => commit({ ...dataRef.current, categories: [...dataRef.current.categories, { id: `c_${uid()}`, name: name.trim(), color }] }),
      updateCategory: (c) => commit({ ...dataRef.current, categories: dataRef.current.categories.map((x) => (x.id === c.id ? { ...c, name: c.name.trim() } : x)) }),
      removeCategory: (id) => {
        const cur = dataRef.current
        commit({ ...cur, categories: cur.categories.filter((c) => c.id !== id), subscriptions: cur.subscriptions.map((s) => (s.category === id ? { ...s, category: 'other' } : s)) })
      },
      clearAll: () => { commit(emptyData()); setSettings({ activeProfile: DEFAULT_PROFILE_ID }) },
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, settings, toasts, loading, user, ready, firstSync, recovery, status, lastSync, error])

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}
