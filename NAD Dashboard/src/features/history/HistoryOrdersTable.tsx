import type { HistoryOrder, HistoryStatus } from '@/data/orderHistory'

const statusClass: Record<HistoryStatus, string> = {
  Completed: 'bg-emerald-50 text-emerald-700',
  Called: 'bg-orange-50 text-orange-600',
  Canceled: 'bg-red-50 text-red-500',
}

interface HistoryOrdersTableProps {
  orders: HistoryOrder[]
  selectedId: string
  onSelect: (id: string) => void
}

export function HistoryOrdersTable({ orders, selectedId, onSelect }: HistoryOrdersTableProps) {
  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
      <div className="overflow-x-auto rounded-xl">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
              <th className="rounded-l-xl px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Wait</th>
              <th className="px-4 py-3 font-semibold">Pickup</th>
              <th className="px-4 py-3 font-semibold">Calls</th>
              <th className="rounded-r-xl px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((row) => {
              const selected = row.id === selectedId
              return (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row.id)}
                  className={`cursor-pointer border-b border-gray-50 last:border-0 transition ${
                    selected ? 'bg-[#FCE8E6]' : 'hover:bg-[#FBF6F4]'
                  }`}
                >
                  <td className="px-4 py-3.5 font-semibold text-nad-ink">#{row.id}</td>
                  <td className="px-4 py-3.5 text-gray-600">{row.date}</td>
                  <td className="px-4 py-3.5 text-gray-600">{row.wait}</td>
                  <td className="px-4 py-3.5 text-gray-600">{row.pickup}</td>
                  <td className="px-4 py-3.5 text-gray-600">{row.calls}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[row.status]}`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              )
            })}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                  No orders match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
