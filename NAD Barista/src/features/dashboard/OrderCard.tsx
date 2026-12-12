import { Clock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Order } from '@/types'

interface OrderCardProps {
  order: Order
  onClick?: () => void
  onCall?: () => void
  onComplete?: () => void
  selected?: boolean
  compact?: boolean
}

export function OrderCard({
  order,
  onClick,
  onCall,
  onComplete,
  selected,
  compact,
}: OrderCardProps) {
  const statusLabel =
    order.status === 'waiting'
      ? compact
        ? 'Waiting...'
        : 'Waiting'
      : order.status === 'waiting_to_end'
        ? 'Waiting...'
        : order.status

  return (
    <div
      className={`
        w-full rounded-2xl border bg-white px-5 py-4 transition
        ${selected ? 'border-nad-mint shadow-sm' : 'border-gray-200'}
      `}
    >
      <button type="button" onClick={onClick} className="flex w-full items-center justify-between text-left">
        <span className="text-2xl font-bold text-nad-ink">#{order.number}</span>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span className="inline-flex items-center gap-1.5 capitalize">
            {!compact && <Clock size={14} />}
            {statusLabel}
          </span>
          <span>{order.time}</span>
        </div>
      </button>

      {!compact && (order.status === 'waiting' || order.status === 'called') && (
        <div className="mt-3 flex gap-2">
          <Button variant="primary" className="flex-1 !py-2 text-sm" onClick={onCall}>
            {order.status === 'called' ? 'Call again' : 'Call'}
          </Button>
          <Button variant="teal" className="flex-1 !py-2 text-sm" onClick={onComplete}>
            Complete
          </Button>
          <Button variant="dark" className="!py-2 text-sm" onClick={onClick}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  )
}
