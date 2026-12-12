import { useEffect, useMemo, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { HistoryFilters, type HistoryFilterState } from '@/features/history/HistoryFilters'
import { HistoryOrdersTable } from '@/features/history/HistoryOrdersTable'
import { OrderTimelinePanel } from '@/features/history/OrderTimelinePanel'
import type { HistoryOrder } from '@/data/orderHistory'
import { ownerApi } from '@/lib/api'

const initialFilters: HistoryFilterState = {
  from: '',
  to: '',
  branch: 'All branches',
  status: 'All',
  phone: 'Any',
  orderQuery: '',
}

function mapOrder(row: any): HistoryOrder {
  return {
    id: String(row.id),
    date: row.date,
    wait: row.wait,
    pickup: row.pickup,
    calls: row.calls,
    status: row.status,
    branch: row.branch,
    addedBy: row.added_by,
    fullDate: row.full_date,
    phoneLinked: Boolean(row.phone_linked),
    note: row.note ?? undefined,
    waitFull: row.wait_full,
    pickupFull: row.pickup_full,
    timeline: (row.timeline ?? []).map((e: any) => ({
      id: String(e.id),
      label: e.label,
      time: e.time,
      detail: e.detail ?? '',
      tone: e.tone,
    })),
  }
}

export function OrderHistoryPage() {
  const [filters, setFilters] = useState<HistoryFilterState>(initialFilters)
  const [orders, setOrders] = useState<HistoryOrder[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const params: Record<string, string> = {
      status: filters.status,
      phone: filters.phone,
      order_query: filters.orderQuery,
    }
    if (filters.from) params.from = filters.from
    if (filters.to) params.to = filters.to

    ownerApi
      .orders(params)
      .then((res) => {
        const mapped = (res.data as any[]).map(mapOrder)
        setOrders(mapped)
        setSelectedId((prev) => prev || mapped[mapped.length - 1]?.id || '')
      })
      .catch((err: Error) => setError(err.message))
  }, [filters])

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      const matchBranch = filters.branch === 'All branches' || order.branch === filters.branch
      return matchBranch
    })
  }, [orders, filters.branch])

  const selected =
    filtered.find((order) => order.id === selectedId) ?? filtered[filtered.length - 1] ?? null

  return (
    <AdminLayout
      title="Order History"
      subtitle="Order history + order timeline"
      activeNav="history"
    >
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <HistoryFilters value={filters} onChange={setFilters} />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.9fr)]">
          <HistoryOrdersTable
            orders={filtered}
            selectedId={selected?.id ?? ''}
            onSelect={setSelectedId}
          />
          <OrderTimelinePanel order={selected} />
        </div>
      </div>
    </AdminLayout>
  )
}
