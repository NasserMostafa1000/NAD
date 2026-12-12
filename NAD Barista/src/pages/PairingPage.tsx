import { AuthLayout } from '@/layouts/AuthLayout'
import { PairingInstructions } from '@/features/pairing/PairingInstructions'
import { PairingCard } from '@/features/pairing/PairingCard'

export function PairingPage() {
  return (
    <AuthLayout>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <PairingInstructions />
        <div className="flex justify-center lg:justify-end">
          <PairingCard />
        </div>
      </div>
    </AuthLayout>
  )
}
