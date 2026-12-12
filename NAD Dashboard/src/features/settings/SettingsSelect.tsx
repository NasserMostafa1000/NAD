import { ChevronDown } from 'lucide-react'

interface SettingsSelectProps {
  value: string
  options: string[]
  onChange: (value: string) => void
  className?: string
}

export function SettingsSelect({ value, options, onChange, className = '' }: SettingsSelectProps) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm font-medium text-nad-ink"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  )
}
