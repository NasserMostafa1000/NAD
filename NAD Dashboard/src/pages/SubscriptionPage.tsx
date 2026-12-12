import { useEffect, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PlanCards, type PlanCard } from '@/features/subscription/PlanCards'
import { InvoicesPanel, type InvoiceRow } from '@/features/subscription/InvoicesPanel'
import { PaymentPanel } from '@/features/subscription/PaymentPanel'
import { ownerApi } from '@/lib/api'

export function SubscriptionPage() {
  const [plans, setPlans] = useState<PlanCard[] | undefined>()
  const [invoices, setInvoices] = useState<InvoiceRow[] | undefined>()
  const [payment, setPayment] = useState<{ label: string; hint: string } | undefined>()
  const [error, setError] = useState('')

  useEffect(() => {
    ownerApi
      .subscription()
      .then((data: any) => {
        setPlans(data.plans)
        setInvoices(data.invoices)
        setPayment(data.payment)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  return (
    <AdminLayout
      title="Subscription"
      subtitle="Manage your plan, invoices, and payment."
      activeNav="subscription"
    >
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <PlanCards plans={plans} />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(260px,0.7fr)]">
          <InvoicesPanel invoices={invoices} />
          <PaymentPanel payment={payment} />
        </div>
      </div>
    </AdminLayout>
  )
}
