import { Link } from 'react-router-dom'
import {
  CreditCard,
  History,
  LayoutDashboard,
  Palette,
  Settings,
  Store,
  Tablet,
  Users,
  Wallet,
  ChevronDown,
} from 'lucide-react'
import { Logo } from '@/components/shared/Logo'
import { CoffeeCup } from '@/components/shared/CoffeeCup'

const navItems = [
  { key: 'overview', label: 'Overview', to: '/overview', icon: LayoutDashboard },
  { key: 'history', label: 'Order History', to: '/history', icon: History },
  { key: 'branches', label: 'Branches', to: '/branches', icon: Store },
  { key: 'staff', label: 'Staff', to: '/staff', icon: Users },
  { key: 'tablets', label: 'Tablets', to: '/tablets', icon: Tablet },
  { key: 'wallet', label: 'Wallet Card & Welcome', to: '/wallet', icon: Wallet },
  { key: 'subscription', label: 'Subscription', to: '/subscription', icon: CreditCard },
  { key: 'branding', label: 'Branding', to: '/branding', icon: Palette },
  { key: 'settings', label: 'Settings', to: '/settings', icon: Settings },
]

interface AdminSidebarProps {
  active: string
}

export function AdminSidebar({ active }: AdminSidebarProps) {
  return (
    <aside className="sticky top-0 flex h-screen w-[240px] shrink-0 flex-col overflow-hidden border-r border-black/5 bg-nad-login px-3 py-4 xl:w-[260px] xl:px-4 xl:py-5">
      <Logo variant="dark" size="sm" className="mb-4 shrink-0 px-2 xl:mb-6" />

      <button
        type="button"
        className="mb-4 flex w-full shrink-0 items-center gap-3 rounded-2xl border border-black/5 bg-white px-3 py-2.5 text-left shadow-sm xl:mb-6"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#E31B23]">
          <Store size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-nad-ink">Café NAD - Main Branch</span>
        </span>
        <ChevronDown size={16} className="text-gray-400" />
      </button>

      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = active === item.key
          return (
            <Link
              key={item.key}
              to={item.to}
              aria-current={isActive ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-[#E31B23] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-white/70 hover:text-nad-ink'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-3 flex shrink-0 justify-center px-1 pb-1 pt-2">
        <CoffeeCup size="sidebar" />
      </div>
    </aside>
  )
}
