import { Delete } from 'lucide-react'

interface KeypadProps {
  onDigit: (digit: string) => void
  onDelete: () => void
  onClear: () => void
  className?: string
}

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'X', '0', 'C'] as const

export function Keypad({ onDigit, onDelete, onClear, className = '' }: KeypadProps) {
  const handle = (key: (typeof keys)[number]) => {
    if (key === 'X') onDelete()
    else if (key === 'C') onClear()
    else onDigit(key)
  }

  return (
    <div className={`grid grid-cols-3 gap-2.5 ${className}`}>
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => handle(key)}
          className="flex h-14 items-center justify-center rounded-2xl bg-nad-key text-xl font-semibold text-nad-ink transition hover:bg-[#dcdcdc] active:scale-[0.98]"
        >
          {key === 'X' ? <Delete size={20} /> : key}
        </button>
      ))}
    </div>
  )
}
