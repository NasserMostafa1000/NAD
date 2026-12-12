import { ordersByHour as fallback } from '@/data/overview'

type HourBar = { hour: string; short: string; value: number }

export function OrdersByHourChart({ data = fallback }: { data?: HourBar[] }) {
  const series = data.length ? data : fallback
  const max = Math.max(1, ...series.map((d) => d.value))
  const peak = series.reduce((a, b) => (b.value > a.value ? b : a))

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-nad-ink">Orders by hour</h3>
          <p className="text-xs text-gray-400">
            Peak: {peak.hour} ({peak.value})
          </p>
        </div>
      </div>

      <div className="flex h-56 items-end gap-1 pt-10 sm:gap-1.5">
        {series.map((bar) => {
          const height = Math.max(8, Math.round((bar.value / max) * 100))
          const isPeak = bar.hour === peak.hour
          return (
            <div key={bar.hour} className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5">
              {isPeak && (
                <div className="absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#E31B23] px-2.5 py-1 text-[10px] font-semibold leading-tight text-white shadow-sm sm:text-xs">
                  {peak.hour}
                  <br />
                  {peak.value} orders
                </div>
              )}
              <div className="flex h-40 w-full items-end">
                <div
                  className={`w-full rounded-t-md transition ${
                    isPeak ? 'bg-[#E31B23]' : 'bg-[#F8C9CB]'
                  }`}
                  style={{ height: `${height}%` }}
                  title={`${bar.hour}: ${bar.value} orders`}
                />
              </div>
              <span className="w-full text-center text-[10px] font-medium leading-none text-gray-400 sm:text-[11px]">
                {bar.short}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
