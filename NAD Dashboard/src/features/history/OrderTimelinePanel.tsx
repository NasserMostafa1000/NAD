import { Clock3, Coffee, Info } from 'lucide-react'
import type { HistoryOrder, HistoryStatus, TimelineTone } from '@/data/orderHistory'

const statusClass: Record<HistoryStatus, string> = {
  Completed: 'bg-emerald-50 text-emerald-700',
  Called: 'bg-orange-50 text-orange-600',
  Canceled: 'bg-red-50 text-red-500',
}

const toneClass: Record<TimelineTone, string> = {
  dark: 'bg-nad-ink',
  muted: 'bg-gray-300',
  amber: 'bg-amber-400',
  green: 'bg-emerald-500',
  red: 'bg-red-400',
}

interface OrderTimelinePanelProps {
  order: HistoryOrder | null
}

export function OrderTimelinePanel({ order }: OrderTimelinePanelProps) {
  if (!order) {
    return (
      <section className="flex h-full min-h-[320px] items-center justify-center rounded-2xl border border-black/5 bg-white p-6 text-sm text-gray-400 shadow-sm">
        Select an order to see its timeline.
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-2xl font-bold text-nad-ink">#{order.id}</h3>
            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[order.status]}`}>
              {order.status}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-gray-500">
            {order.fullDate} · ({order.branch}) · added by {order.addedBy}
          </p>
        </div>
      </div>

      <ol className="relative space-y-0 pl-1">
        {order.timeline.map((event, index) => {
          const isLast = index === order.timeline.length - 1
          return (
            <li key={event.id} className="relative flex gap-3 pb-5 last:pb-0">
              {!isLast && (
                <span className="absolute left-[7px] top-4 h-[calc(100%-8px)] w-px bg-gray-200" aria-hidden />
              )}
              <span className={`relative z-10 mt-1.5 size-3.5 shrink-0 rounded-full ${toneClass[event.tone]}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-nad-ink">{event.label}</span>
                  <span className="text-xs font-medium text-gray-400">{event.time}</span>
                </div>
                {event.detail && <p className="mt-0.5 text-sm text-gray-500">{event.detail}</p>}
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-2 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#FCE8E6] px-4 py-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Clock3 size={13} className="text-[#E31B23]" />
            Wait
          </div>
          <p className="text-lg font-bold text-nad-ink">{order.waitFull}</p>
        </div>
        <div className="rounded-2xl bg-[#FCE8E6] px-4 py-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Coffee size={13} className="text-[#E31B23]" />
            Pickup
          </div>
          <p className="text-lg font-bold text-nad-ink">{order.pickupFull}</p>
        </div>
      </div>

      {order.note && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#F7F5F2] px-3 py-2.5 text-sm text-gray-600">
          <Info size={15} className="mt-0.5 shrink-0 text-gray-400" />
          {order.note}
        </p>
      )}
    </section>
  )
}
