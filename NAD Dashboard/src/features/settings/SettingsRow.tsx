import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface SettingsRowProps {
  icon: LucideIcon
  title: string
  description?: string
  children: ReactNode
}

export function SettingsRow({ icon: Icon, title, description, children }: SettingsRowProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 py-4 first:border-0 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FCE8E6] text-[#E31B23]">
          <Icon size={16} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-nad-ink">{title}</p>
          {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
        </div>
      </div>
      <div className="sm:ml-4">{children}</div>
    </div>
  )
}
