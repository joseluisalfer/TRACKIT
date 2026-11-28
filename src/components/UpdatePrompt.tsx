import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from './ui'
import { useApp } from '@/context/AppContext'

const HOUR = 60 * 60 * 1000

/** Registra el Service Worker y avisa cuando hay una versión nueva lista. */
export default function UpdatePrompt() {
  const { notify } = useApp()
  const { needRefresh: [needRefresh, setNeedRefresh], offlineReady: [offlineReady, setOfflineReady], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return
      // iOS no comprueba actualizaciones a menudo: forzamos al volver a la app y cada hora.
      const check = () => { if (document.visibilityState === 'visible') void reg.update().catch(() => {}) }
      document.addEventListener('visibilitychange', check)
      setInterval(check, HOUR)
    },
  })
  useEffect(() => {
    if (offlineReady) { notify('Lista para usar sin conexión'); setOfflineReady(false) }
  }, [offlineReady, notify, setOfflineReady])

  if (!needRefresh) return null
  return (
    <div role="alert" className="rise fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-xl md:bottom-6 md:left-auto md:right-6 md:mx-0">
      <p className="flex-1 text-sm font-medium">Hay una versión nueva de TRACKIT.</p>
      <Button onClick={() => setNeedRefresh(false)}>Luego</Button>
      <Button variant="primary" onClick={() => void updateServiceWorker(true)}>Actualizar</Button>
    </div>
  )
}
