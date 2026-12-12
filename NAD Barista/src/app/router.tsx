import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PairingPage } from '@/pages/PairingPage'
import { OrdersPage } from '@/pages/OrdersPage'
import { ReservationPage } from '@/pages/ReservationPage'
import { getDeviceToken } from '@/lib/api'

function RequireDevice({ children }: { children: React.ReactNode }) {
  if (!getDeviceToken()) return <Navigate to="/pair" replace />
  return children
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PairingPage />} />
        <Route path="/pair" element={<PairingPage />} />
        <Route
          path="/orders"
          element={
            <RequireDevice>
              <OrdersPage />
            </RequireDevice>
          }
        />
        <Route
          path="/reservations"
          element={
            <RequireDevice>
              <ReservationPage />
            </RequireDevice>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
