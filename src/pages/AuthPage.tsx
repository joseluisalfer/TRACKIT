import { useRef, useState, type FormEvent } from 'react'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { useI18n } from '@/hooks/useI18n'
import type { TKey } from '@/i18n'
import Logo from '@/components/Logo'
import { Button, Field, inputCls } from '@/components/ui'

type Mode = 'in' | 'up' | 'forgot'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Traduce los mensajes de Supabase a textos claros; si no se reconoce, se muestra tal cual. */
function friendly(msg: string): TKey | null {
  const m = msg.toLowerCase()
  if (m.includes('invalid login')) return 'auth.err.invalid'
  if (m.includes('already registered')) return 'auth.err.exists'
  if (m.includes('not confirmed')) return 'auth.err.unconfirmed'
  if (m.includes('rate limit') || m.includes('too many')) return 'auth.err.rate'
  if (m.includes('failed to fetch') || m.includes('network')) return 'auth.err.network'
  return null
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  const { setSettings } = useApp()
  const { t, lang } = useI18n()
  const other = lang === 'es' ? 'en' : 'es'
  return (
    <div className="min-h-dvh px-5 pb-[max(2rem,var(--safe-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] md:grid md:place-items-center">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2"><Logo /><span className="text-lg font-bold tracking-tight">TRACKIT</span></div>
          <button type="button" aria-label={t('auth.lang')} lang={other} onClick={() => setSettings({ language: other })}
            className="min-h-10 rounded-lg border border-line px-3 text-sm font-semibold uppercase text-mute hover:text-ink">{other}</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function AuthPage() {
  const { cloud } = useApp()
  const { t } = useI18n()
  const [mode, setMode] = useState<Mode>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ email?: TKey; password?: TKey }>({})
  const [sent, setSent] = useState<'confirm' | 'reset' | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const go = (m: Mode) => { setMode(m); setError(null); setErrors({}); setSent(null) }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const err: typeof errors = {}
    if (!EMAIL_RE.test(email.trim())) err.email = 'auth.errEmail'
    if (mode !== 'forgot' && password.length < 6) err.password = 'auth.errPw'
    setErrors(err); setError(null)
    if (err.email || err.password) { formRef.current?.querySelector<HTMLElement>(err.email ? '#au-email' : '#au-pw')?.focus(); return }
    setBusy(true)
    try {
      const mail = email.trim()
      if (mode === 'in') await cloud.signIn(mail, password)
      else if (mode === 'up') { if (await cloud.signUp(mail, password)) setSent('confirm') }
      else { await cloud.resetPassword(mail); setSent('reset') }
    } catch (x) {
      const msg = x instanceof Error ? x.message : String(x)
      const key = friendly(msg)
      setError(key ? t(key) : msg)
    } finally { setBusy(false) }
  }

  if (sent) {
    return (
      <AuthShell>
        <div role="status" className="grid justify-items-start gap-3">
          <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-sunken text-accent"><MailCheck className="size-6" /></span>
          <h1 className="text-2xl font-bold tracking-tight">{sent === 'confirm' ? t('auth.sentConfirmTitle') : t('auth.sentResetTitle')}</h1>
          <p className="text-mute">{t(sent === 'confirm' ? 'auth.sentConfirmText' : 'auth.sentResetText', { email: email.trim() })}</p>
          <Button className="mt-2 w-full" onClick={() => go('in')}>{t('auth.back')}</Button>
        </div>
      </AuthShell>
    )
  }
  const title = mode === 'in' ? 'auth.titleIn' : mode === 'up' ? 'auth.titleUp' : 'auth.titleForgot'
  const sub = mode === 'in' ? 'auth.subIn' : mode === 'up' ? 'auth.subUp' : 'auth.subForgot'
  const inv = (k: 'email' | 'password', id: string) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${id}-err` : undefined })

  return (
    <AuthShell>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t(title)}</h1>
      <p className="mt-1.5 text-mute">{t(sub)}</p>
      {mode !== 'forgot' && (
        <div role="group" aria-label={t('acc.title')} className="mt-6 grid grid-cols-2 rounded-xl border border-line p-1">
          {(['in', 'up'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => go(m)}
              className={`min-h-10 rounded-lg text-sm font-semibold transition-colors ${mode === m ? 'bg-accent text-accent-ink' : 'text-mute hover:text-ink'}`}>
              {t(m === 'in' ? 'auth.tabIn' : 'auth.tabUp')}
            </button>
          ))}
        </div>
      )}
      <form ref={formRef} onSubmit={(e) => void submit(e)} noValidate className="mt-5 grid gap-4">
        <Field id="au-email" label={t('auth.email')} error={errors.email && t(errors.email)}>
          <input id="au-email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
            enterKeyHint={mode === 'forgot' ? 'send' : 'next'} value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} {...inv('email', 'au-email')} />
        </Field>
        {mode !== 'forgot' && (
          <Field id="au-pw" label={t('auth.password')} error={errors.password && t(errors.password)}>
            <div className="relative">
              <input id="au-pw" name="password" type={show ? 'text' : 'password'} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} enterKeyHint="go"
                value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-12`} {...inv('password', 'au-pw')} />
              <button type="button" aria-label={show ? t('auth.hidePw') : t('auth.showPw')} aria-pressed={show} onClick={() => setShow(!show)}
                className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg text-mute hover:text-ink">
                {show ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
              </button>
            </div>
            {mode === 'up' && !errors.password && <p className="mt-1 text-sm text-mute">{t('auth.pwHint')}</p>}
          </Field>
        )}
        {error && <p role="alert" className="rounded-lg bg-sunken px-3 py-2.5 text-sm text-danger">{error}</p>}
        <Button variant="primary" type="submit" disabled={busy} className="min-h-12 w-full text-base">
          {t(mode === 'in' ? 'auth.submitIn' : mode === 'up' ? 'auth.submitUp' : 'auth.submitForgot')}
        </Button>
        {mode === 'in' && <button type="button" onClick={() => go('forgot')} className="justify-self-center text-sm font-medium text-accent hover:underline">{t('auth.forgot')}</button>}
        {mode === 'forgot' && <button type="button" onClick={() => go('in')} className="justify-self-center text-sm font-medium text-accent hover:underline">{t('auth.back')}</button>}
      </form>
      <p className="mt-8 text-center text-sm text-mute">{t('auth.benefit')}</p>
    </AuthShell>
  )
}
