import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppProvider } from '@/context/AppContext'
import AppLayout from '@/layouts/AppLayout'
import Dashboard from '@/pages/Dashboard'
import Subscriptions from '@/pages/Subscriptions'
import Settings from '@/pages/Settings'
import Payments from '@/pages/Payments'
import Stats from '@/pages/Stats'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="suscripciones" element={<Subscriptions />} />
            <Route path="pagos" element={<Payments />} />
            <Route path="estadisticas" element={<Stats />} />
            <Route path="configuracion" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
