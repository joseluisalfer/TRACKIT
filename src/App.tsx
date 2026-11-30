import { BrowserRouter, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppProvider, useApp } from '@/context/AppContext'
import AppLayout from '@/layouts/AppLayout'
import Dashboard from '@/pages/Dashboard'
import Recurring from '@/pages/Recurring'
import Settings from '@/pages/Settings'
import Payments from '@/pages/Payments'
import Stats from '@/pages/Stats'
import AuthPage from '@/pages/AuthPage'
import SetPasswordPage from '@/pages/SetPasswordPage'
import Splash from '@/components/Splash'

/** Con la nube configurada, hay que iniciar sesión; sin ella, la app funciona solo en este dispositivo. */
function Gate({ children }: { children: ReactNode }) {
  const { cloud } = useApp()
  if (!cloud.configured) return <>{children}</>
  if (!cloud.ready) return <Splash />
  if (cloud.recovery) return <SetPasswordPage />
  if (!cloud.user) return <AuthPage />
  if (!cloud.firstSync) return <Splash syncing />
  return <>{children}</>
}

export default function App() {
  return (
    <AppProvider>
      <Gate>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="suscripciones" element={<Recurring kind="expense" />} />
            <Route path="ingresos" element={<Recurring kind="income" />} />
            <Route path="pagos" element={<Payments />} />
            <Route path="estadisticas" element={<Stats />} />
            <Route path="configuracion" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </Gate>
    </AppProvider>
  )
}
