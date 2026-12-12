import { Keypad } from '@/components/ui/Keypad'
import { Button } from '@/components/ui/Button'
import { useKeypadInput } from '@/hooks/useKeypadInput'

interface NewOrderPanelProps {
  nextOrderNumber?: string
  busy?: boolean
  onAddOrder?: (value: string) => void
  onNextOrder?: () => void
}

export function NewOrderPanel({
  nextOrderNumber = '—',
  busy,
  onAddOrder,
  onNextOrder,
}: NewOrderPanelProps) {
  const { value, display, onDigit, onDelete, onClear, isComplete } = useKeypadInput(4)

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-center text-2xl font-bold text-nad-ink">New Order</h2>

      <div className="mb-4 flex items-center justify-center gap-3 rounded-xl bg-[#efefef] px-4 py-4">
        {display.map((ch, i) => (
          <span key={i} className="min-w-[1.25rem] text-center text-2xl font-semibold text-gray-500">
            {ch}
          </span>
        ))}
      </div>

      <Keypad onDigit={onDigit} onDelete={onDelete} onClear={onClear} className="mb-5" />

      <div className="mt-auto space-y-2.5">
        <Button
          variant={isComplete && !busy ? 'primary' : 'disabled'}
          fullWidth
          disabled={!isComplete || busy}
          onClick={() => {
            onAddOrder?.(value)
            onClear()
          }}
        >
          Add Order
        </Button>
        <Button variant="teal" fullWidth disabled={busy} onClick={onNextOrder}>
          Next Order #{nextOrderNumber} →
        </Button>
      </div>
    </div>
  )
}
