import { ChevronDown, MoreVertical } from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { Toggle } from '@/components/ui/Toggle'
import { useClock } from '@/hooks/useClock'

interface DashboardHeaderProps {
  online: boolean
  onOnlineChange: (value: boolean) => void
  variant?: 'branch' | 'user'
  userName?: string
}

export function DashboardHeader({
  online,
  onOnlineChange,
  variant = 'branch',
  userName = 'Sara',
}: DashboardHeaderProps) {
  const clock = useClock({
    time: '10:02 Am',
    date: variant === 'user' ? 'Sat 24 Jun 2023' : 'Sat, Oct, 26, 24',
  })

  return (
    <header className="flex items-center justify-between rounded-2xl bg-nad-header px-5 py-3.5 text-white">
      <div className="flex min-w-[180px] items-center gap-3">
        {variant === 'branch' && (
          <>
            <button
              type="button"
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
              aria-label="Menu"
            >
              <MoreVertical size={20} />
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full bg-[#2a2e31] px-3 py-1.5"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3ecf8e] text-sm font-bold text-white">
                B
              </span>
              <span className="text-sm font-medium">Branch 1</span>
              <ChevronDown size={16} className="text-white/70" />
            </button>
          </>
        )}

        {variant === 'user' && (
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full bg-[#2a2e31] px-3 py-1.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3ecf8e] text-sm font-bold text-white">
              S
            </span>
            <span className="text-sm font-medium">{userName}</span>
            <ChevronDown size={16} className="text-white/70" />
          </button>
        )}
      </div>

      <Logo variant="light" size="sm" />

      <div className="flex min-w-[220px] items-center justify-end gap-4">
        <Toggle checked={online} onChange={onOnlineChange} />
        <div className="rounded-xl bg-[#2a2e31] px-3.5 py-1.5 text-right leading-tight">
          <div className="text-base font-semibold">{clock.time}</div>
          <div className="text-[11px] text-white/60">{clock.date}</div>
        </div>
      </div>
    </header>
  )
}
