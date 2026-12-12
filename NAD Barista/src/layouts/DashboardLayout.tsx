import type { ReactNode } from 'react'
import { DashboardHeader } from '@/features/dashboard/DashboardHeader'
import { TabSwitcher } from '@/features/dashboard/TabSwitcher'
import { ConnectionBanner } from '@/features/dashboard/ConnectionBanner'
import type { DashboardTab } from '@/types'

interface DashboardLayoutProps {
  children: ReactNode
  online: boolean
  onOnlineChange: (value: boolean) => void
  activeTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
  showTabs?: boolean
  headerVariant?: 'branch' | 'user'
  showConnectionBanner?: boolean
  beige?: boolean
}

export function DashboardLayout({
  children,
  online,
  onOnlineChange,
  activeTab,
  onTabChange,
  showTabs = true,
  headerVariant = 'branch',
  showConnectionBanner = false,
  beige = false,
}: DashboardLayoutProps) {
  return (
    <div className={`min-h-screen ${beige ? 'bg-nad-beige' : 'bg-nad-bg'} p-4 md:p-6`}>
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1400px] flex-col gap-4">
        <DashboardHeader
          online={online}
          onOnlineChange={onOnlineChange}
          variant={headerVariant}
        />

        {showTabs && <TabSwitcher active={activeTab} onChange={onTabChange} />}

        <main className="flex-1">{children}</main>

        {showConnectionBanner && <ConnectionBanner />}
      </div>
    </div>
  )
}
