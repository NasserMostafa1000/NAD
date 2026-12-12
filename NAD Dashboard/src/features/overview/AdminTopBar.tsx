import { useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, LogOut } from 'lucide-react'
import { authApi, setToken } from '@/lib/api'

interface AdminTopBarProps {
  title: string
  subtitle?: string
}

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('nad_user') || 'null') as {
      name?: string
      email?: string
      role?: string
      is_platform_admin?: boolean
    } | null
  } catch {
    return null
  }
}

export function AdminTopBar({ title, subtitle }: AdminTopBarProps) {
  const navigate = useNavigate()
  const user = readUser()
  const name = user?.name ?? 'User'
  const role = user?.is_platform_admin ? 'Platform Admin' : user?.role === 'owner' ? 'Owner' : 'Admin'

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      /* ignore */
    }
    setToken(null)
    localStorage.removeItem('nad_user')
    navigate('/login')
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 lg:px-8">
      <div className="flex items-start gap-3">
        <span className="mt-1.5 hidden h-8 w-1 shrink-0 rounded-full bg-[#E31B23] sm:block" aria-hidden />
        <div>
          <h1 className="text-2xl font-bold text-nad-ink md:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-2xl border border-black/5 bg-white px-3.5 py-2.5 text-sm font-medium text-nad-ink shadow-sm"
        >
          <CalendarDays size={16} className="text-gray-400" />
          Today
          <ChevronDown size={14} className="text-gray-400" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-black/5 bg-white px-2.5 py-1.5 shadow-sm">
          <img
            src={`https://i.pravatar.cc/80?u=${encodeURIComponent(user?.email ?? name)}`}
            alt={name}
            className="h-9 w-9 rounded-full object-cover"
          />
          <span className="pr-1 text-left leading-tight">
            <span className="block text-sm font-semibold text-nad-ink">{name}</span>
            <span className="block text-xs text-gray-500">{role}</span>
          </span>
          <button
            type="button"
            onClick={logout}
            className="mr-1 rounded-lg p-1.5 text-gray-400 transition hover:bg-[#F7F5F2] hover:text-[#E31B23]"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  )
}
