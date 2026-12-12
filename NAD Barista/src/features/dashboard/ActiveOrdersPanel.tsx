import { Badge } from '@/components/ui/Badge'
import type { Order } from '@/types'

interface ActiveOrdersPanelProps {
  orders: Order[]
}

export function ActiveOrdersPanel({ orders }: ActiveOrdersPanelProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-2xl font-bold text-nad-ink">Active orders</h2>

      <div className="space-y-3">
        {orders.map((order) => (
          <div
            key={order.id}
            className="flex items-center justify-between rounded-2xl border border-gray-200 px-5 py-4"
          >
            <span className="text-2xl font-bold text-nad-ink">#{order.number}</span>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {(order.badges ?? [order.status]).map((badge) => (
                <Badge
                  key={badge}
                  className="rounded-lg px-3 py-1 text-sm font-medium"
                  tone={
                    badge === 'called'
                      ? 'mint'
                      : badge === 'waiting_to_end'
                        ? 'pink'
                        : 'grey'
                  }
                >
                  {badge === 'waiting_to_end'
                    ? 'waiting to end'
                    : badge === 'waiting'
                      ? 'waiting'
                      : 'Called'}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
