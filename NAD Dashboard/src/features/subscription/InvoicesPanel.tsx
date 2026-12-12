import { FileText } from 'lucide-react'
import { invoices as fallbackInvoices } from '@/data/subscription'

export type InvoiceRow = {
  id: string
  date: string
  plan: string
  branches: number
  amount: string
  status: string
}

export function InvoicesPanel({ invoices }: { invoices?: InvoiceRow[] }) {
  const rows = invoices?.length ? invoices : (fallbackInvoices as unknown as InvoiceRow[])

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
      <div className="mb-4 flex items-center gap-2">
        <FileText size={18} className="text-[#E31B23]" />
        <h2 className="text-base font-bold text-nad-ink">Invoices</h2>
      </div>

      <div className="overflow-x-auto rounded-xl">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
              <th className="rounded-l-xl px-4 py-3 font-semibold">Invoice</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Plan</th>
              <th className="px-4 py-3 font-semibold">Branches</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="rounded-r-xl px-4 py-3 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {rows.map((invoice) => (
              <tr key={invoice.id} className="border-b border-gray-50 last:border-0">
                <td className="px-4 py-3.5 font-semibold text-nad-ink">{invoice.id}</td>
                <td className="px-4 py-3.5 text-gray-600">{invoice.date}</td>
                <td className="px-4 py-3.5 text-gray-600">{invoice.plan}</td>
                <td className="px-4 py-3.5 text-gray-600">{invoice.branches}</td>
                <td className="px-4 py-3.5 text-gray-600">{invoice.amount}</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {invoice.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    className="text-sm font-semibold text-[#E31B23] hover:underline"
                  >
                    Download
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-gray-500">
                  No invoices yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
