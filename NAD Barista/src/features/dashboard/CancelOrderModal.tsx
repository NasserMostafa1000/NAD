import { Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface CancelOrderModalProps {
  open: boolean
  orderNumber: string
  onClose: () => void
  onConfirm: () => void
}

export function CancelOrderModal({
  open,
  orderNumber,
  onClose,
  onConfirm,
}: CancelOrderModalProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffe4e8]">
        <Trash2 size={20} className="text-nad-coral" />
      </div>

      <h3 className="mb-2 pr-6 text-xl font-bold text-nad-ink">
        Cancel order #{orderNumber}?
      </h3>
      <p className="mb-7 text-sm leading-relaxed text-gray-500">
        This will remove the selected order from the board. This action cannot be undone.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose}>
          Keep Order
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          Cancel Order
        </Button>
      </div>
    </Modal>
  )
}
