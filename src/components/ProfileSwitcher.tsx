import { useApp } from '@/context/AppContext'
import { useI18n } from '@/hooks/useI18n'

/** Selector del perfil activo. Con un solo perfil no se muestra. */
export default function ProfileSwitcher({ className = '' }: { className?: string }) {
  const { profiles, activeProfile, setSettings } = useApp()
  const { t } = useI18n()
  if (profiles.length < 2) return null
  return (
    <select aria-label={t('profile.label')} value={activeProfile} onChange={(e) => setSettings({ activeProfile: e.target.value })}
      className={`min-h-10 max-w-full rounded-lg border border-line bg-surface px-2.5 text-base font-medium text-ink md:text-sm ${className}`}>
      {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      <option value="all">{t('profile.all')}</option>
    </select>
  )
}
