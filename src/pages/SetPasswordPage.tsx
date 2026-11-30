import { useState, type FormEvent } from 'react'
import { useApp } from '@/context/AppContext'
import { useI18n } from '@/hooks/useI18n'
import type { TKey } from '@/i18n'
import { Button, Field, inputCls } from '@/components/ui'
import { AuthShell } from './AuthPage'

/** Se muestra al abrir el enlace de «olvidé mi contraseña». */
export default function SetPasswordPage() {
  const { cloud, notify } = useApp()
  const { t } = useI18n()
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState('')
  const [err, setErr] = useState<TKey | null>(null), [apiErr, setApiErr] = useState<string | null>(null), [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setApiErr(null)
    if (pw.length < 6) { setErr('auth.errPw'); return }
    if (pw !== pw2) { setErr('auth.errMatch'); return }
    setErr(null); setBusy(true)
    try { await cloud.updatePassword(pw); notify(t('auth.pwUpdated')) } catch (x) { setApiErr(x instanceof Error ? x.message : String(x)) } finally { setBusy(false) }
  }
  return (
    <AuthShell>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t('auth.newPwTitle')}</h1>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-6 grid gap-4">
        <Field id="np-1" label={t('auth.newPw')} error={err === 'auth.errPw' ? t(err) : undefined}>
          <input id="np-1" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputCls} />
        </Field>
        <Field id="np-2" label={t('auth.newPw2')} error={err === 'auth.errMatch' ? t(err) : undefined}>
          <input id="np-2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} className={inputCls} />
        </Field>
        {apiErr && <p role="alert" className="rounded-lg bg-sunken px-3 py-2.5 text-sm text-danger">{apiErr}</p>}
        <Button variant="primary" type="submit" disabled={busy} className="min-h-12 w-full text-base">{t('auth.newPwSubmit')}</Button>
      </form>
    </AuthShell>
  )
}
