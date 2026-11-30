import { useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { CURRENCIES } from '@/data/constants'
import { useI18n } from '@/hooks/useI18n'
import { LANGS, type Lang } from '@/i18n'
import { Button, Confirm, inputCls } from '@/components/ui'
import ProfilesManager from '@/components/ProfilesManager'
import CategoriesManager from '@/components/CategoriesManager'
import RemindersSettings from '@/components/RemindersSettings'
import AccountSettings from '@/components/AccountSettings'

export default function Settings() {
  const { settings, setSettings, clearAll, notify } = useApp()
  const { t } = useI18n()
  const [confirm, setConfirm] = useState<'clear' | null>(null)
  return (
    <div className="grid max-w-xl gap-8">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t('set.title')}</h1>
      <section aria-labelledby="s-look" className="grid gap-4">
        <h2 id="s-look" className="font-semibold">{t('set.appearance')}</h2>
        <div role="group" aria-label={t('set.theme')} className="inline-flex w-fit rounded-lg border border-line p-1">
          {([['system', t('set.system'), Monitor], ['light', t('set.light'), Sun], ['dark', t('set.dark'), Moon]] as const).map(([id, label, I]) => (
            <button key={id} type="button" aria-pressed={settings.themePref === id} onClick={() => setSettings({ themePref: id })}
              className={`flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${settings.themePref === id ? 'bg-accent text-accent-ink' : 'text-mute hover:text-ink'}`}>
              <I className="size-4" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        <div className="grid max-w-48 gap-4">
          <div>
            <label htmlFor="lang" className="mb-1.5 block text-sm font-medium">{t('set.language')}</label>
            <select id="lang" value={settings.language} onChange={(e) => setSettings({ language: e.target.value as Lang })} className={inputCls}>
              {LANGS.map((l) => <option key={l.id} value={l.id} lang={l.id}>{l.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="cur" className="mb-1.5 block text-sm font-medium">{t('set.currency')}</label>
            <select id="cur" value={settings.currency} onChange={(e) => setSettings({ currency: e.target.value })} className={inputCls}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
        </div>
      </section>
      <ProfilesManager />
      <CategoriesManager />
      <RemindersSettings />
      <AccountSettings />
      <section aria-labelledby="s-data" className="grid gap-3">
        <h2 id="s-data" className="font-semibold">{t('set.data')}</h2>
        <p className="text-sm text-mute">{t('set.dataNote')}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setConfirm('clear')} className="text-danger">{t('set.deleteAll')}</Button>
        </div>
      </section>
      <section aria-labelledby="s-about"><h2 id="s-about" className="mb-1 font-semibold">{t('set.about')}</h2><p className="text-sm text-mute">{t('set.aboutText', { version: __APP_VERSION__ })}</p></section>
      <Confirm open={confirm === 'clear'} title={t('set.clearTitle')} text={t('set.clearText')} action={t('set.clearAction')} onConfirm={() => { clearAll(); notify(t('set.clearDone')) }} onClose={() => setConfirm(null)} />
    </div>
  )
}
