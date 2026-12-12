import { Coffee } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { DashboardTab } from '@/types'

interface TabSwitcherProps {
  active: DashboardTab
  onChange: (tab: DashboardTab) => void
  activeOrders?: number
  upcomingReservations?: number
}

export function TabSwitcher({
  active,
  onChange,
  activeOrders = 8,
  upcomingReservations = 2,
}: TabSwitcherProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => onChange('orders')}
        className={`
          flex items-center justify-center gap-3 rounded-2xl px-6 py-4 transition
          ${active === 'orders' ? 'bg-nad-header text-white' : 'bg-nad-mint-tab text-nad-ink'}
        `}
      >
        <Coffee size={22} strokeWidth={2.2} />
        <span className="text-lg font-semibold">orders</span>
        <Badge tone="red">{activeOrders} Active</Badge>
      </button>

      <button
        type="button"
        onClick={() => onChange('reservations')}
        className={`
          flex items-center justify-center gap-3 rounded-2xl px-6 py-4 transition
          ${active === 'reservations' ? 'bg-nad-header text-white' : 'bg-nad-mint-tab text-nad-ink'}
        `}
      >
        <Coffee size={22} strokeWidth={2.2} />
        <span className="text-lg font-semibold">Reservation</span>
        <Badge tone="teal">{upcomingReservations} Upcoming</Badge>
      </button>
    </div>
  )
}
