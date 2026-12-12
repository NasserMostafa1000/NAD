import { useState, type FormEvent } from 'react'
import { Coins, Minus, Plus } from 'lucide-react'
import { branchPlanSummary } from '@/data/branches'

interface AddBranchPanelProps {
  onAdd: (branch: { name: string; location: string; code: string }) => void
}

function formatAed(amount: number) {
  return `AED ${amount.toLocaleString('en-US')}`
}

export function AddBranchPanel({ onAdd }: AddBranchPanelProps) {
  const [count, setCount] = useState(1)
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [code, setCode] = useState('')

  const pricePerBranch = branchPlanSummary.pricePerBranch
  const total = count * pricePerBranch

  const canSubmit = name.trim() && location.trim() && code.trim()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    onAdd({
      name: name.trim(),
      location: location.trim(),
      code: code.trim().startsWith('#') ? code.trim() : `#${code.trim()}`,
    })
    setName('')
    setLocation('')
    setCode('')
    setCount(1)
  }

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
      <div className="mb-5 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE8E6] text-[#E31B23]">
          <Plus size={16} strokeWidth={2.5} />
        </span>
        <h2 className="text-base font-bold text-nad-ink">Add New Branch</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-[#FBF8F6] px-4 py-3">
            <p className="mb-2 text-xs font-medium text-gray-500">Number of Branches</p>
            <div className="inline-flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCount((c) => Math.max(1, c - 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-nad-ink transition hover:bg-white"
                aria-label="Decrease branches"
              >
                <Minus size={14} />
              </button>
              <span className="min-w-6 text-center text-lg font-bold text-nad-ink">{count}</span>
              <button
                type="button"
                onClick={() => setCount((c) => c + 1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-nad-ink transition hover:bg-white"
                aria-label="Increase branches"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-[#FBF8F6] px-4 py-3">
            <p className="mb-2 text-xs font-medium text-gray-500">Price per Branch</p>
            <p className="text-lg font-bold text-nad-ink">{formatAed(pricePerBranch)}</p>
          </div>

          <div className="rounded-2xl border border-[#F5C9C6] bg-[#FCE8E6] px-4 py-3">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Coins size={13} className="text-[#E31B23]" />
              Additional Total
            </p>
            <p className="text-lg font-bold text-[#E31B23]">{formatAed(total)}</p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Branch Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Marina Branch"
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-nad-ink placeholder:text-gray-400"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Location</span>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Dubai, UAE"
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-nad-ink placeholder:text-gray-400"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Code</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. #12345"
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-nad-ink placeholder:text-gray-400"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-2xl bg-[#E31B23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c9161d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add a Branch
          </button>
        </div>
      </form>
    </section>
  )
}
