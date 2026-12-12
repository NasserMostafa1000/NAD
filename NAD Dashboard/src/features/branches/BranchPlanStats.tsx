import { CalendarDays, Crown, Store } from 'lucide-react'
import { branchPlanSummary } from '@/data/branches'

export type BranchSummary = {
  plan_name?: string
  plan_price?: string
  plan_unit?: string
  next_renewal?: string | null
}

interface BranchPlanStatsProps {
  activeCount: number
  summary?: BranchSummary
}

export function BranchPlanStats({ activeCount, summary }: BranchPlanStatsProps) {
  const planPrice = summary?.plan_price ?? branchPlanSummary.planPrice
  const planUnit = summary?.plan_unit ?? branchPlanSummary.planUnit
  const planName = summary?.plan_name ?? 'Branded Plan'
  const nextRenewal = summary?.next_renewal ?? branchPlanSummary.nextRenewal

  const items = [
    {
      icon: Crown,
      label: planName,
      value: planPrice,
      hint: planUnit,
    },
    {
      icon: Store,
      label: 'Active Branches',
      value: `${activeCount} Branches`,
      hint: null as string | null,
    },
    {
      icon: CalendarDays,
      label: 'Next Renewal',
      value: nextRenewal ?? '—',
      hint: null as string | null,
    },
  ]

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid gap-4 sm:grid-cols-3 sm:gap-0">
        {items.map((item, index) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className={`flex items-center gap-3 sm:px-5 ${
                index > 0 ? 'sm:border-l sm:border-gray-100' : ''
              } ${index === 0 ? 'sm:pl-1' : ''} ${index === items.length - 1 ? 'sm:pr-1' : ''}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FCE8E6] text-[#E31B23]">
                <Icon size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{item.label}</p>
                <p className="truncate text-base font-bold text-nad-ink">
                  {item.value}
                  {item.hint && (
                    <span className="ml-1 text-sm font-medium text-gray-400">{item.hint}</span>
                  )}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
