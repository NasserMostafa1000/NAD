import { MoreVertical, Store } from 'lucide-react'
import type { BranchRow } from '@/data/branches'

interface BranchesTableProps {
  branches: BranchRow[]
}

export function BranchesTable({ branches }: BranchesTableProps) {
  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Store size={18} className="text-[#E31B23]" />
        <h2 className="text-base font-bold text-[#E31B23]">Your Branches</h2>
      </div>

      <div className="overflow-x-auto rounded-xl">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
              <th className="rounded-l-xl px-4 py-3 font-semibold">Branch Name</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Subscription</th>
              <th className="px-4 py-3 font-semibold">Code</th>
              <th className="px-4 py-3 font-semibold">Renews On</th>
              <th className="rounded-r-xl px-4 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((branch) => (
              <tr key={branch.id} className="border-b border-gray-50 last:border-0">
                <td className="px-4 py-3.5 font-semibold text-nad-ink">{branch.name}</td>
                <td className="px-4 py-3.5 text-gray-600">{branch.location}</td>
                <td className="px-4 py-3.5 text-gray-600">{branch.subscription}</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {branch.code}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-gray-600">{branch.renewsOn}</td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-50 hover:text-nad-ink"
                    aria-label={`Actions for ${branch.name}`}
                  >
                    <MoreVertical size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
