import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { CURRENCIES } from '@/data/constants'
import { Button, Confirm, inputCls } from '@/components/ui'

export default function Settings() {
  const { settings, setSettings, loadDemo, clearAll, notify } = useApp()
  const [confirm, setConfirm] = useState<'demo' | 'clear' | null>(null)
  return (
    <div className="grid max-w-xl gap-8">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Configuración</h1>
      <section aria-labelledby="s-look" className="grid gap-4">
        <h2 id="s-look" className="font-semibold">Apariencia</h2>
        <div role="group" aria-label="Tema" className="inline-flex w-fit rounded-lg border border-line p-1">
          {([['light', 'Claro', Sun], ['dark', 'Oscuro', Moon]] as const).map(([id, label, I]) => (
            <button key={id} type="button" aria-pressed={settings.theme === id} onClick={() => setSettings({ theme: id })}
              className={`flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${settings.theme === id ? 'bg-accent text-accent-ink' : 'text-mute hover:text-ink'}`}>
              <I className="size-4" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        <div className="max-w-48">
          <label htmlFor="cur" className="mb-1.5 block text-sm font-medium">Moneda por defecto</label>
          <select id="cur" value={settings.currency} onChange={(e) => setSettings({ currency: e.target.value })} className={inputCls}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
      </section>
      <section aria-labelledby="s-data" className="grid gap-3">
        <h2 id="s-data" className="font-semibold">Datos</h2>
        <p className="text-sm text-mute">Se guardan solo en este dispositivo.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setConfirm('demo')}>Restablecer datos de demostración</Button>
          <Button onClick={() => setConfirm('clear')} className="text-danger">Eliminar todos los datos</Button>
        </div>
      </section>
      <section aria-labelledby="s-about"><h2 id="s-about" className="mb-1 font-semibold">Acerca de TRACKIT</h2><p className="text-sm text-mute">Versión {__APP_VERSION__}. Controla tus suscripciones y pagos recurrentes.</p></section>
      <Confirm open={confirm === 'demo'} title="¿Restablecer demostración?" text="Se reemplazarán tus suscripciones actuales por los datos de ejemplo." action="Restablecer" onConfirm={() => { loadDemo(); notify('Datos de demostración restablecidos') }} onClose={() => setConfirm(null)} />
      <Confirm open={confirm === 'clear'} title="¿Eliminar todos los datos?" text="Se borrarán todas tus suscripciones. No se puede deshacer." action="Eliminar todo" onConfirm={() => { clearAll(); notify('Datos eliminados') }} onClose={() => setConfirm(null)} />
    </div>
  )
}
