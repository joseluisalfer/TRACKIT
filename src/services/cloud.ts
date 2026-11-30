import type { SupabaseClient } from '@supabase/supabase-js'
import type { AppData } from '@/types'

export interface CloudSnapshot { data: AppData; updatedAt: string }
export interface CloudUser { id: string; email: string }

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
/** Sin variables de entorno la app funciona solo en local. */
export const cloudConfigured = Boolean(URL && KEY)

let client: Promise<SupabaseClient> | null = null
/** La librería se carga bajo demanda: sin configurar la nube no pesa nada. */
const getClient = () => (client ??= import('@supabase/supabase-js').then((m) => m.createClient(URL!, KEY!)))

const toUser = (u: { id: string; email?: string | null } | null | undefined): CloudUser | null => (u ? { id: u.id, email: u.email ?? '' } : null)

export const cloudAuth = {
  async session(): Promise<CloudUser | null> {
    const { data } = await (await getClient()).auth.getSession()
    return toUser(data.session?.user)
  },
  async signIn(email: string, password: string) {
    const { error } = await (await getClient()).auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
  },
  /** Devuelve true si hay que confirmar el correo antes de entrar. */
  async signUp(email: string, password: string): Promise<boolean> {
    const { data, error } = await (await getClient()).auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
    if (error) throw new Error(error.message)
    return !data.session
  },
  async signOut() { await (await getClient()).auth.signOut() },
  async recover(email: string) {
    const { error } = await (await getClient()).auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
    if (error) throw new Error(error.message)
  },
  async updatePassword(password: string) {
    const { error } = await (await getClient()).auth.updateUser({ password })
    if (error) throw new Error(error.message)
  },
  onChange(cb: (u: CloudUser | null, event: string) => void): () => void {
    let off = () => {}
    void getClient().then((c) => { off = c.auth.onAuthStateChange((e, s) => cb(toUser(s?.user), e)).data.subscription.unsubscribe })
    return () => off()
  },
}

export const cloudStore = {
  async pull(userId: string): Promise<CloudSnapshot | null> {
    const { data, error } = await (await getClient()).from('trackit_data').select('data, updated_at').eq('user_id', userId).maybeSingle()
    if (error) throw new Error(error.message)
    return data ? { data: data.data as AppData, updatedAt: data.updated_at as string } : null
  },
  async push(userId: string, snap: CloudSnapshot): Promise<void> {
    const { error } = await (await getClient()).from('trackit_data').upsert({ user_id: userId, data: snap.data, updated_at: snap.updatedAt })
    if (error) throw new Error(error.message)
  },
}
