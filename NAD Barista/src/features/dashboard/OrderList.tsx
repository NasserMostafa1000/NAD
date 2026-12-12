import type { Order, StatusFilter } from '@/types'
import { OrderCard } from './OrderCard'
import { OrderFilters } from './OrderFilters'

interface OrderListProps {
  orders: Order[]
  filter: StatusFilter
  counts?: Record<string, number>
  onFilterChange: (filter: StatusFilter) => void
  onSelectOrder?: (order: Order) => void
  onCallOrder?: (order: Order) => void
  onCompleteOrder?: (order: Order) => void
  selectedId?: string
  mode?: 'orders' | 'reservations'
}

export function OrderList({
  orders,
  filter,
  counts,
  onFilterChange,
  onSelectOrder,
  onCallOrder,
  onCompleteOrder,
  selectedId,
  mode = 'orders',
}: OrderListProps) {
  const filters =
    mode === 'orders'
      ? [
          {
            key: 'all' as const,
            label: `Waiting (${counts?.waiting ?? orders.filter((o) => o.status === 'waiting').length})`,
            tone: 'default' as const,
          },
          {
            key: 'called' as const,
            label: `${counts?.called ?? 0} called`,
            tone: 'pink' as const,
          },
          {
            key: 'completed' as const,
            label: `${counts?.completed_today ?? 0} Completed`,
            tone: 'teal' as const,
          },
          {
            key: 'cancelled' as const,
            label: `${counts?.cancelled_today ?? 0} Cancelled`,
            tone: 'grey' as const,
          },
        ]
      : [
          { key: 'active' as const, label: 'Active Order', tone: 'red' as const },
          { key: 'called' as const, label: 'called', tone: 'default' as const },
          { key: 'completed' as const, label: 'Completed', tone: 'teal' as const },
          { key: 'cancelled' as const, label: 'Cancelled', tone: 'grey' as const },
        ]

  const filtered =
    filter === 'all'
      ? orders.filter((o) => o.status === 'waiting')
      : filter === 'active'
        ? orders.filter((o) => o.status === 'waiting' || o.status === 'called')
        : orders.filter((o) => o.status === filter)

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm">
      <OrderFilters items={filters} active={filter} onChange={onFilterChange} />

      <div className="mt-4 flex flex-1 flex-col gap-3 overflow-y-auto">
        {filtered.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            selected={selectedId === order.id}
            onClick={() => onSelectOrder?.(order)}
            onCall={() => onCallOrder?.(order)}
            onComplete={() => onCompleteOrder?.(order)}
            compact={mode === 'reservations'}
          />
        ))}
        {!filtered.length && (
          <p className="py-10 text-center text-sm text-gray-500">No orders in this view.</p>
        )}
      </div>
    </div>
  )
}
