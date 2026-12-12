import { RefreshCw, Smartphone, UserPlus, Wallet } from 'lucide-react'
import { walletStats as fallbackStats } from '@/data/wallet'

const icons = {
  wallet: Wallet,
  userPlus: UserPlus,
  refresh: RefreshCw,
  devices: Smartphone,
} as const

const toneClass = {
  red: 'bg-[#FCE8E6] text-[#E31B23]',
  pink: 'bg-[#FDE8EE] text-[#E84B6A]',
} as const

type Stat = {
  id: string
  label: string
  value: string
  icon: keyof typeof icons
  tone: keyof typeof toneClass
}

export function WalletStats({ stats }: { stats?: Stat[] }) {
  const rows = stats?.length ? stats : (fallbackStats as unknown as Stat[])

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {rows.map((stat) => {
        const Icon = icons[stat.icon] ?? Wallet
        return (
          <div
            key={stat.id}
            className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white px-4 py-3.5 shadow-sm"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${toneClass[stat.tone] ?? toneClass.red}`}
            >
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-gray-500">{stat.label}</p>
              <p className="text-lg font-bold text-nad-ink">{stat.value}</p>
            </div>
          </div>
        )
      })}
    </section>
  )
}
