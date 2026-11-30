import { useApp } from '@/context/AppContext'
import { useI18n } from '@/hooks/useI18n'
import { permission, remindersSupported, requestPermission, show } from '@/services/notifications'
import { Button, inputCls } from './ui'

const OPTIONS = [0, 1, 2, 3, 7]

export default function RemindersSettings() {
  const { settings, setSettings, notify } = useApp()
  const { t } = useI18n()
  const r = settings.reminders
  const supported = remindersSupported()
  const toggle = async () => {
    if (r.enabled) { setSettings({ reminders: { ...r, enabled: false } }); return }
    if ((await requestPermission()) !== 'granted') { notify(t('rem.denied'), 'error'); return }
    setSettings({ reminders: { ...r, enabled: true } })
  }
  const test = async () => {
    if (permission() !== 'granted' && (await requestPermission()) !== 'granted') { notify(t('rem.denied'), 'error'); return }
    await show('TRACKIT', t('rem.testBody'), 'trackit-test')
  }
  return (
    <section aria-labelledby="s-rem" className="grid gap-3">
      <div><h2 id="s-rem" className="font-semibold">{t('rem.title')}</h2><p className="text-sm text-mute">{supported ? t('rem.note') : t('rem.unsupported')}</p></div>
      {supported && (
        <>
          <div className="flex items-center justify-between gap-4">
            <span id="rem-label" className="text-sm font-medium">{t('rem.enable')}</span>
            <button type="button" role="switch" aria-checked={r.enabled} aria-labelledby="rem-label" onClick={() => void toggle()}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${r.enabled ? 'bg-accent' : 'bg-line'}`}>
              <span aria-hidden="true" className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${r.enabled ? 'left-[1.4rem]' : 'left-0.5'}`} />
            </button>
          </div>
          {r.enabled && (
            <div className="grid max-w-64 gap-3">
              <div>
                <label htmlFor="rem-days" className="mb-1.5 block text-sm font-medium">{t('rem.days')}</label>
                <select id="rem-days" value={r.daysBefore} onChange={(e) => setSettings({ reminders: { ...r, daysBefore: Number(e.target.value) } })} className={inputCls}>
                  {OPTIONS.map((n) => <option key={n} value={n}>{n === 0 ? t('rem.sameDay') : t('rem.daysBefore', { n })}</option>)}
                </select>
              </div>
              <Button className="w-fit" onClick={() => void test()}>{t('rem.test')}</Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
