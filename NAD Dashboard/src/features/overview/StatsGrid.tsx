import {
  Coffee,
  CreditCard,
  Phone,
  RefreshCw,
  ShoppingBag,
  Timer,
  X,
} from 'lucide-react'
import { overviewStats } from '@/data/overview'

const iconMap = {
  bag: ShoppingBag,
  timer: Timer,
  cup: Coffee,
  refresh: RefreshCw,
  x: X,
  phone: Phone,
  card: CreditCard,
} as const

type Stat = {
  id: string
  label: string
  value: string
  hint: string
  tone: string
  icon: keyof typeof iconMap
}

export function StatsGrid({ stats = overviewStats as unknown as Stat[] }: { stats?: Stat[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {stats.map((stat) => {
        const Icon = iconMap[stat.icon] ?? ShoppingBag
        const iconColor = stat.tone === 'green' ? 'text-emerald-600 bg-emerald-50' : 'text-[#E31B23] bg-red-50'
        return (
          <div
            key={stat.id}
            className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${iconColor}`}>
                <Icon size={16} />
              </span>
            </div>
            <p className="text-2xl font-bold tracking-tight text-nad-ink">{stat.value}</p>
            <p className="mt-1 text-xs text-gray-400">{stat.hint}</p>
          </div>
        )
      })}
    </div>
  )
}
