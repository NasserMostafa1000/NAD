interface ToggleProps {
  checked: boolean
  onChange: (value: boolean) => void
  labelOn?: string
  labelOff?: string
  className?: string
}

export function Toggle({
  checked,
  onChange,
  labelOn = 'online',
  labelOff = 'offline',
  className = '',
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <span
        className={`
          relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition
          ${checked ? 'bg-nad-mint' : 'bg-gray-500'}
        `}
      >
        <span
          className={`
            inline-block h-5 w-5 transform rounded-full bg-white shadow transition
            ${checked ? 'translate-x-5' : 'translate-x-0.5'}
          `}
        />
      </span>
      <span className="text-sm font-medium text-white/90">
        {checked ? labelOn : labelOff}
      </span>
    </button>
  )
}
