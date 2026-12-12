import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { orderHistoryRows } from '@/data/overview'
import { ownerApi } from '@/lib/api'

const statusClass: Record<string, string> = {
  Completed: 'bg-emerald-50 text-emerald-700',
  Called: 'bg-orange-50 text-orange-600',
  Canceled: 'bg-gray-100 text-gray-500',
}

type Row = {
  id: string
  wait: string
  pickup: string
  calls: number
  status: string
}

export function OrderHistoryTable() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [rowsData, setRowsData] = useState<Row[]>(orderHistoryRows as unknown as Row[])

  useEffect(() => {
    ownerApi
      .orders({ per_page: '10' })
      .then((res) => {
        const mapped = (res.data as any[]).map((o) => ({
          id: String(o.id),
          wait: o.wait,
          pickup: o.pickup,
          calls: Number(o.calls ?? 0),
          status: o.status,
        }))
        if (mapped.length) setRowsData(mapped)
      })
      .catch(() => {
        /* keep fallback */
      })
  }, [])

  const rows = useMemo(() => {
    return rowsData.filter((row) => {
      const matchQuery = !query || row.id.includes(query.replace('#', ''))
      const matchStatus = status === 'All statuses' || row.status === status
      return matchQuery && matchStatus
    })
  }, [query, status, rowsData])

  return (
    <section id="history" className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-bold text-nad-ink">Order History</h3>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm">
            <Search size={15} className="text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order #"
              className="w-36 border-0 bg-transparent placeholder:text-gray-400"
            />
          </label>
          <label className="relative inline-flex items-center">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="appearance-none rounded-xl border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm"
            >
              <option>All statuses</option>
              <option>Completed</option>
              <option>Called</option>
              <option>Canceled</option>
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-gray-400" />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
              <th className="rounded-l-xl px-4 py-3">Order</th>
              <th className="px-4 py-3">Wait</th>
              <th className="px-4 py-3">Pickup</th>
              <th className="px-4 py-3">Calls</th>
              <th className="rounded-r-xl px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-gray-50 last:border-0">
                <td className="px-4 py-3 font-semibold text-nad-ink">#{row.id}</td>
                <td className="px-4 py-3 text-gray-600">{row.wait}</td>
                <td className="px-4 py-3 text-gray-600">{row.pickup}</td>
                <td className="px-4 py-3 text-gray-600">{row.calls}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      statusClass[row.status] ?? 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
