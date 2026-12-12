import type { ReactNode } from 'react'
import { CalendarDays, ChevronDown, Search } from 'lucide-react'

export interface HistoryFilterState {
  from: string
  to: string
  branch: string
  status: string
  phone: string
  orderQuery: string
}

interface HistoryFiltersProps {
  value: HistoryFilterState
  onChange: (next: HistoryFilterState) => void
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-gray-500">{label}</span>
      {children}
    </label>
  )
}

function SelectField({
  value,
  onChange,
  children,
}: {
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-8 text-sm font-medium text-nad-ink"
      >
        {children}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
    </div>
  )
}

export function HistoryFilters({ value, onChange }: HistoryFiltersProps) {
  const set = <K extends keyof HistoryFilterState>(key: K, next: HistoryFilterState[K]) => {
    onChange({ ...value, [key]: next })
  }

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1fr_1fr_1.1fr_0.9fr_0.9fr_1.2fr]">
        <Field label="From">
          <div className="relative">
            <input
              type="date"
              value={value.from}
              onChange={(e) => set('from', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-nad-ink"
            />
            <CalendarDays size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>
        </Field>

        <Field label="To">
          <div className="relative">
            <input
              type="date"
              value={value.to}
              onChange={(e) => set('to', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-nad-ink"
            />
            <CalendarDays size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>
        </Field>

        <Field label="Branch">
          <SelectField value={value.branch} onChange={(v) => set('branch', v)}>
            <option>All branches</option>
            <option>Branch 1</option>
            <option>Branch 2</option>
          </SelectField>
        </Field>

        <Field label="Status">
          <SelectField value={value.status} onChange={(v) => set('status', v)}>
            <option>All</option>
            <option>Completed</option>
            <option>Called</option>
            <option>Canceled</option>
          </SelectField>
        </Field>

        <Field label="Phone">
          <SelectField value={value.phone} onChange={(v) => set('phone', v)}>
            <option>Any</option>
            <option>Linked</option>
            <option>Not linked</option>
          </SelectField>
        </Field>

        <Field label="Order #">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={value.orderQuery}
              onChange={(e) => set('orderQuery', e.target.value)}
              placeholder="e.g. 128"
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-nad-ink placeholder:text-gray-400"
            />
          </div>
        </Field>
      </div>
    </section>
  )
}
