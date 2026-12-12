import type { ReactNode } from 'react'
import { AdminSidebar } from '@/features/overview/AdminSidebar'
import { AdminTopBar } from '@/features/overview/AdminTopBar'

interface AdminLayoutProps {
  children: ReactNode
  title: string
  subtitle?: string
  activeNav?: string
}

export function AdminLayout({ children, title, subtitle, activeNav = 'overview' }: AdminLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F5F2]">
      <AdminSidebar active={activeNav} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopBar title={title} subtitle={subtitle} />
        <main className="min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-2 lg:px-8">{children}</main>
      </div>
    </div>
  )
}
