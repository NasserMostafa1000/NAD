import { useEffect, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { adminApi } from '@/lib/api'

export function AdminPage() {
  const [overview, setOverview] = useState<any>(null)
  const [venues, setVenues] = useState<any[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([adminApi.overview(), adminApi.venues()])
      .then(([ov, vn]) => {
        setOverview(ov)
        setVenues(vn.data as any[])
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  const stats = overview?.stats ?? {}

  return (
    <AdminLayout title="Platform Admin" subtitle="NAD operations overview" activeNav="overview">
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ['Active venues', stats.active_venues],
            ['Branches', stats.branches],
            ['Tablets online', stats.tablets_online],
            ['Orders today', stats.orders_today],
            ['Phones linked today', stats.phones_linked_today],
            ['Wallet cards', stats.wallet_cards],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-nad-ink">{value ?? '—'}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-nad-ink">Venues</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
                  <th className="rounded-l-xl px-4 py-3">Name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="rounded-r-xl px-4 py-3">Branches</th>
                </tr>
              </thead>
              <tbody>
                {venues.map((v) => (
                  <tr key={v.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-semibold text-nad-ink">{v.name}</td>
                    <td className="px-4 py-3 text-gray-600">{v.status}</td>
                    <td className="px-4 py-3 text-gray-600">{v.plan ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{v.branches}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
