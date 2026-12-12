import { Phone } from 'lucide-react'
import { customerPhones as fallbackPhones, orderOutcomes as fallbackOutcomes } from '@/data/overview'

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M16.37 12.23c.03 3.23 2.83 4.31 2.86 4.32-.02.07-.45 1.53-1.48 3.03-.89 1.3-1.82 2.59-3.28 2.62-1.43.03-1.89-.85-3.53-.85-1.63 0-2.14.82-3.5.87-1.4.05-2.47-1.41-3.37-2.7C2.27 16.88.79 11.8 2.6 8.37c.9-1.71 2.51-2.79 4.26-2.82 1.33-.03 2.58.9 3.53.9.94 0 2.41-1.11 4.06-.95.69.03 2.63.28 3.88 2.11-.1.06-2.32 1.35-2.3 4.62ZM14.7 4.45c.72-.87 1.2-2.08 1.07-3.28-1.03.04-2.28.69-3.02 1.56-.66.77-1.24 2-1.08 3.18 1.14.09 2.31-.58 3.03-1.46Z" />
    </svg>
  )
}

function AndroidIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M17.6 9.48 19.07 6.9a.4.4 0 0 0-.15-.55.4.4 0 0 0-.55.15l-1.51 2.62A9.9 9.9 0 0 0 12 8.2a9.9 9.9 0 0 0-4.86.92L5.63 6.5a.4.4 0 0 0-.55-.15.4.4 0 0 0-.15.55l1.47 2.58C3.92 11.02 2.8 13.35 2.8 16h18.4c0-2.65-1.12-4.98-3.6-6.52ZM8.4 14.2a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm7.2 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" />
    </svg>
  )
}

type Outcome = { label: string; value: number; tone?: string }
type PhoneRow = { id: 'iphone' | 'android' | 'none' | string; label: string; count: number; value: number }

function PhoneRowIcon({ id }: { id: string }) {
  if (id === 'iphone') return <AppleIcon className="size-4 text-nad-ink" />
  if (id === 'android') return <AndroidIcon className="size-4 text-nad-ink" />
  return <Phone className="size-4 text-gray-400" strokeWidth={2} />
}

export function OutcomesPanel({
  outcomes = fallbackOutcomes as unknown as Outcome[],
  phones = fallbackPhones as unknown as PhoneRow[],
}: {
  outcomes?: Outcome[]
  phones?: PhoneRow[]
}) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-base font-bold text-nad-ink">How orders ended</h3>
        <div className="space-y-3">
          {outcomes.map((row) => (
            <div key={row.label}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-gray-600">{row.label}</span>
                <span className="font-semibold text-nad-ink">{row.value}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${
                    row.tone === 'brand' ? 'bg-[#E31B23]' : 'bg-gray-300'
                  }`}
                  style={{ width: `${row.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-base font-bold text-nad-ink">Customer phones</h3>
        <ul className="space-y-3.5">
          {phones.map((row) => (
            <li key={row.id}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center gap-2 text-gray-600">
                  <PhoneRowIcon id={row.id} />
                  {row.label}
                </span>
                <span className="shrink-0 font-semibold text-nad-ink">
                  {row.count}{' '}
                  <span className="font-medium text-gray-400">({row.value}%)</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${
                    row.id === 'iphone' ? 'bg-[#E31B23]' : 'bg-gray-300'
                  }`}
                  style={{ width: `${row.value}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
