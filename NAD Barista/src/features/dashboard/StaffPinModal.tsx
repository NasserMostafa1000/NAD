import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { Staff } from '@/lib/api'

interface StaffPinModalProps {
  open: boolean
  staff: Staff[]
  error?: string
  onSubmit: (staffId: string, pin: string) => Promise<void> | void
}

export function StaffPinModal({ open, staff, error, onSubmit }: StaffPinModalProps) {
  const [staffId, setStaffId] = useState('')
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (staff[0]?.id) setStaffId(staff[0].id)
  }, [staff])

  return (
    <Modal open={open} onClose={() => undefined}>
      <h2 className="mb-1 pr-8 text-xl font-bold text-nad-ink">Start shift</h2>
      <p className="mb-4 text-sm text-gray-500">Enter staff PIN to take orders on this tablet.</p>

      <div className="space-y-4">
        <label className="block text-sm text-gray-600">
          Staff
          <select
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-nad-ink"
          >
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role.replace('_', ' ')})
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-gray-600">
          PIN
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 tracking-[0.4em] text-nad-ink"
            placeholder="••••"
          />
        </label>

        {error && <p className="text-sm font-medium text-[#E31B23]">{error}</p>}

        <Button
          variant="primary"
          fullWidth
          disabled={pin.length !== 4 || loading || !staffId}
          onClick={async () => {
            setLoading(true)
            try {
              await onSubmit(staffId, pin)
              setPin('')
            } finally {
              setLoading(false)
            }
          }}
        >
          {loading ? 'Checking…' : 'Start shift'}
        </Button>
      </div>
    </Modal>
  )
}
