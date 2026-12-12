import type { StatusFilter } from '@/types'

interface FilterItem {
  key: StatusFilter
  label: string
  tone?: 'default' | 'pink' | 'teal' | 'grey' | 'red'
}

interface OrderFiltersProps {
  items: FilterItem[]
  active: StatusFilter
  onChange: (key: StatusFilter) => void
}

const toneClasses = {
  default: 'bg-white text-nad-ink border-gray-200',
  pink: 'bg-[#ffe4e8] text-[#c23b4a] border-transparent',
  teal: 'bg-[#d8f5ea] text-[#0b6b52] border-transparent',
  grey: 'bg-[#ececec] text-gray-600 border-transparent',
  red: 'bg-nad-coral text-white border-transparent',
}

export function OrderFilters({ items, active, onChange }: OrderFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const isActive = active === item.key
        const tone = item.tone ?? 'default'

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={`
              rounded-full border px-3.5 py-1.5 text-sm font-semibold transition
              ${toneClasses[tone]}
              ${isActive ? 'ring-2 ring-nad-ink/10' : ''}
            `}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
