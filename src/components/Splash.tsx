import { useI18n } from '@/hooks/useI18n'
import Logo from './Logo'

export default function Splash({ syncing = false }: { syncing?: boolean }) {
  const { t } = useI18n()
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <div className="grid justify-items-center gap-3">
        <span className="rise"><Logo size="size-12" icon="size-6" /></span>
        <p className="text-sm text-mute">{syncing ? t('auth.syncing') : t('auth.loading')}</p>
      </div>
    </div>
  )
}
