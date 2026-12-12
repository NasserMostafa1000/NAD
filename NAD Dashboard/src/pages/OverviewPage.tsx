import { useEffect, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { StatsGrid } from '@/features/overview/StatsGrid'
import { OrdersByHourChart } from '@/features/overview/OrdersByHourChart'
import { OutcomesPanel } from '@/features/overview/OutcomesPanel'
import { OrderHistoryTable } from '@/features/overview/OrderHistoryTable'
import { ownerApi } from '@/lib/api'
import {
  customerPhones as fallbackPhones,
  orderOutcomes as fallbackOutcomes,
  ordersByHour as fallbackHours,
  overviewStats as fallbackStats,
} from '@/data/overview'

export function OverviewPage() {
  const [stats, setStats] = useState(fallbackStats as unknown as Array<Record<string, string>>)
  const [hours, setHours] = useState(fallbackHours)
  const [outcomes, setOutcomes] = useState(fallbackOutcomes as unknown as Array<Record<string, string | number>>)
  const [phones, setPhones] = useState(fallbackPhones as unknown as Array<Record<string, string | number>>)
  const [error, setError] = useState('')

  useEffect(() => {
    ownerApi
      .overview()
      .then((data: any) => {
        setStats(data.stats)
        setHours(data.orders_by_hour)
        setOutcomes(data.outcomes)
        setPhones(data.phones)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  return (
    <AdminLayout
      title="Overview"
      subtitle="Today • live data from NAD backend"
      activeNav="overview"
    >
      <div className="space-y-5">
        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
            API: {error} — showing fallback sample data.
          </p>
        )}
        <StatsGrid stats={stats as any} />
        <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <OrdersByHourChart data={hours as any} />
          <OutcomesPanel outcomes={outcomes as any} phones={phones as any} />
        </div>
        <OrderHistoryTable />
      </div>
    </AdminLayout>
  )
}
