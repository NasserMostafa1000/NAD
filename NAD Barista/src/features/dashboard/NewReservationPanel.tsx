import { useState } from 'react'
import { ChevronDown, Clock, Minus, Plus, User } from 'lucide-react'
import { Keypad } from '@/components/ui/Keypad'
import { Button } from '@/components/ui/Button'
import { useKeypadInput } from '@/hooks/useKeypadInput'

interface NewReservationPanelProps {
  onAdd?: () => void
}

export function NewReservationPanel({ onAdd }: NewReservationPanelProps) {
  const { display, onDigit, onDelete, onClear } = useKeypadInput(4)
  const [guests, setGuests] = useState(4)
  const [time, setTime] = useState('07:00 AM')

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-center text-2xl font-bold text-nad-ink">New Reservation</h2>

      <div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-[#efefef] px-4 py-4">
        {display.map((ch, i) => (
          <span key={i} className="min-w-[1.25rem] text-center text-2xl font-semibold text-gray-500">
            {ch}
          </span>
        ))}
      </div>

      <Keypad onDigit={onDigit} onDelete={onDelete} onClear={onClear} className="mb-4" />

      <div className="mb-3 flex items-center justify-between rounded-xl border border-gray-200 px-3 py-2.5">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <User size={16} />
          Number of guest
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGuests((g) => Math.max(1, g - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"
          >
            <Minus size={14} />
          </button>
          <span className="w-6 text-center font-semibold">{guests}</span>
          <button
            type="button"
            onClick={() => setGuests((g) => g + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <label className="mb-5 flex items-center justify-between rounded-xl border border-gray-200 px-3 py-2.5">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <Clock size={16} />
          Time
        </div>
        <div className="relative">
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="appearance-none bg-transparent pr-6 text-sm font-semibold text-nad-ink"
          >
            <option>07:00 AM</option>
            <option>07:30 AM</option>
            <option>08:00 AM</option>
            <option>08:30 AM</option>
            <option>09:00 AM</option>
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </label>

      <Button variant="primary" fullWidth className="mt-auto" onClick={onAdd}>
        Add Order
      </Button>
    </div>
  )
}
