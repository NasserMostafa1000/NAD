import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '@/pages/LoginPage'
import { OverviewPage } from '@/pages/OverviewPage'
import { OrderHistoryPage } from '@/pages/OrderHistoryPage'
import { BranchesPage } from '@/pages/BranchesPage'
import { StaffPage } from '@/pages/StaffPage'
import { TabletsPage } from '@/pages/TabletsPage'
import { WalletPage } from '@/pages/WalletPage'
import { SubscriptionPage } from '@/pages/SubscriptionPage'
import { BrandingPage } from '@/pages/BrandingPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { AdminPage } from '@/pages/AdminPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('nad_token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/overview" element={<RequireAuth><OverviewPage /></RequireAuth>} />
        <Route path="/history" element={<RequireAuth><OrderHistoryPage /></RequireAuth>} />
        <Route path="/branches" element={<RequireAuth><BranchesPage /></RequireAuth>} />
        <Route path="/staff" element={<RequireAuth><StaffPage /></RequireAuth>} />
        <Route path="/tablets" element={<RequireAuth><TabletsPage /></RequireAuth>} />
        <Route path="/wallet" element={<RequireAuth><WalletPage /></RequireAuth>} />
        <Route path="/subscription" element={<RequireAuth><SubscriptionPage /></RequireAuth>} />
        <Route path="/branding" element={<RequireAuth><BrandingPage /></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
