import { RefreshCw, WifiOff } from 'lucide-react'

interface ConnectionBannerProps {
  lastSyncedAt?: string
  onRefresh?: () => void
}

export function ConnectionBanner({
  lastSyncedAt = '10:02 AM',
  onRefresh,
}: ConnectionBannerProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-nad-alert px-5 py-3.5 text-sm text-[#9a3412]">
      <WifiOff size={18} className="shrink-0" />
      <p className="flex-1 font-medium">
        Connection lost. Orders are read-only. Reconnecting... Last synced at {lastSyncedAt}
      </p>
      <button
        type="button"
        onClick={onRefresh}
        className="rounded-lg p-1.5 hover:bg-orange-200/60"
        aria-label="Refresh"
      >
        <RefreshCw size={16} />
      </button>
    </div>
  )
}
