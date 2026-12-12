import { useEffect, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import type { BranchRow } from '@/data/branches'
import { BranchPlanStats, type BranchSummary } from '@/features/branches/BranchPlanStats'
import { BranchesTable } from '@/features/branches/BranchesTable'
import { AddBranchPanel } from '@/features/branches/AddBranchPanel'
import { ownerApi } from '@/lib/api'

function mapBranch(row: any): BranchRow {
  return {
    id: String(row.id),
    name: row.name,
    location: row.location ?? '',
    subscription: row.subscription ?? 'Branded',
    code: row.code ?? '',
    renewsOn: row.renews_on ?? '—',
  }
}

export function BranchesPage() {
  const [branches, setBranches] = useState<BranchRow[]>([])
  const [summary, setSummary] = useState<BranchSummary | undefined>()
  const [error, setError] = useState('')

  const load = () =>
    ownerApi
      .branches()
      .then((res: any) => {
        const list = res.branches ?? res.data ?? []
        setBranches(list.map(mapBranch))
        if (res.summary) setSummary(res.summary)
      })
      .catch((err: Error) => setError(err.message))

  useEffect(() => {
    load()
  }, [])

  const handleAdd = async (branch: { name: string; location: string; code: string }) => {
    try {
      await ownerApi.createBranch(branch)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add branch')
    }
  }

  return (
    <AdminLayout
      title="Branches"
      subtitle="Manage Your cafe Branches"
      activeNav="branches"
    >
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <BranchPlanStats activeCount={branches.length} summary={summary} />
        <BranchesTable branches={branches} />
        <AddBranchPanel onAdd={handleAdd} />
      </div>
    </AdminLayout>
  )
}
