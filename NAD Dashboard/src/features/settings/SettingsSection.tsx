import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface SettingsSectionProps {
  icon: LucideIcon
  title: string
  subtitle: string
  children: ReactNode
}

export function SettingsSection({ icon: Icon, title, subtitle, children }: SettingsSectionProps) {
  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E31B23] text-white">
          <Icon size={18} />
        </span>
        <div>
          <h2 className="text-base font-bold text-nad-ink">{title}</h2>
          <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
        </div>
      </div>
      <div>{children}</div>
    </section>
  )
}
