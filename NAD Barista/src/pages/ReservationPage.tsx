import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { NewReservationPanel } from '@/features/dashboard/NewReservationPanel'
import { QRReservePanel } from '@/features/dashboard/QRReservePanel'
import { OrderList } from '@/features/dashboard/OrderList'
import { ActiveOrdersPanel } from '@/features/dashboard/ActiveOrdersPanel'
import { reservationOrders, offlineOrders } from '@/data/mockOrders'
import type { DashboardTab, StatusFilter } from '@/types'

export function ReservationPage() {
  const navigate = useNavigate()
  const [online, setOnline] = useState(true)
  const [filter, setFilter] = useState<StatusFilter>('active')

  const handleTabChange = (tab: DashboardTab) => {
    if (tab === 'orders') navigate('/orders')
  }

  if (!online) {
    return (
      <DashboardLayout
        online={online}
        onOnlineChange={setOnline}
        activeTab="orders"
        onTabChange={handleTabChange}
        headerVariant="user"
        showConnectionBanner
        beige
      >
        <ActiveOrdersPanel orders={offlineOrders} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout
      online={online}
      onOnlineChange={setOnline}
      activeTab="reservations"
      onTabChange={handleTabChange}
    >
      <div className="grid h-full gap-4 lg:grid-cols-[280px_1fr_320px] xl:grid-cols-[300px_1.1fr_340px]">
        <NewReservationPanel />
        <QRReservePanel />
        <OrderList
          orders={reservationOrders}
          filter={filter}
          onFilterChange={setFilter}
          mode="reservations"
        />
      </div>
    </DashboardLayout>
  )
}
