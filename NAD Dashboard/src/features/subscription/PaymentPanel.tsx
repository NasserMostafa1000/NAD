import { CreditCard } from 'lucide-react'
import { paymentMethod as fallbackPayment } from '@/data/subscription'

export function PaymentPanel({
  payment,
}: {
  payment?: { label: string; hint: string }
}) {
  const method = payment ?? fallbackPayment

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <CreditCard size={18} className="text-[#E31B23]" />
        <h2 className="text-base font-bold text-nad-ink">Payment</h2>
      </div>

      <p className="text-sm text-gray-600">
        {method.label} · {method.hint}
      </p>

      <button
        type="button"
        className="mt-5 rounded-2xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-nad-ink transition hover:bg-[#FBF8F6]"
      >
        Update card
      </button>
    </section>
  )
}
