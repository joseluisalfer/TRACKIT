import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { useI18n } from '@/hooks/useI18n'
import { Button, Confirm } from './ui'

/** El inicio de sesión vive en la pantalla de acceso; aquí se ve el estado de la cuenta. */
export default function AccountSettings() {
  const { cloud, notify } = useApp()
  const { t, locale } = useI18n()
  const [confirm, setConfirm] = useState(false)
  const when = cloud.lastSync ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(cloud.lastSync)) : null
  return (
    <section aria-labelledby="s-acc" className="grid gap-3">
      <div><h2 id="s-acc" className="font-semibold">{t('acc.title')}</h2>
        <p className="text-sm text-mute">{cloud.configured ? t('acc.note') : t('acc.notConfigured')}</p></div>
      {cloud.configured && cloud.user && (
        <div className="grid gap-3">
          <p className="text-sm font-medium">{t('acc.signedAs', { email: cloud.user.email })}</p>
          <p aria-live="polite" className={`text-sm ${cloud.status === 'error' ? 'text-danger' : 'text-mute'}`}>
            {cloud.status === 'syncing' ? t('acc.syncing') : cloud.status === 'error' ? t('acc.error', { msg: cloud.error ?? '' }) : when ? t('acc.synced', { date: when }) : t('acc.never')}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void cloud.syncNow()} disabled={cloud.status === 'syncing'}>{t('acc.syncNow')}</Button>
            <Button onClick={() => setConfirm(true)}>{t('acc.signOut')}</Button>
          </div>
        </div>
      )}
      <Confirm open={confirm} title={t('acc.signOutTitle')} text={t('acc.signOutText')} action={t('acc.signOut')}
        onConfirm={() => void cloud.signOut().then(() => notify(t('acc.bye')))} onClose={() => setConfirm(false)} />
    </section>
  )
}
