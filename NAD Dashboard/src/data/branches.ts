export interface BranchRow {
  id: string
  name: string
  location: string
  subscription: string
  code: string
  renewsOn: string
}

export const branchPlanSummary = {
  planName: 'Branded Plan',
  planPrice: 'AED 2,900',
  planUnit: '/branch /year',
  activeBranches: 2,
  nextRenewal: 'Oct 26, 2025',
  pricePerBranch: 2400,
} as const

export const initialBranches: BranchRow[] = [
  {
    id: '1',
    name: 'Main Branch',
    location: 'Dubai, UAE',
    subscription: 'Branded',
    code: '#45678',
    renewsOn: 'Oct 26, 2025',
  },
  {
    id: '2',
    name: 'Downtown Branch',
    location: 'Dubai, UAE',
    subscription: 'Branded',
    code: '#hy678',
    renewsOn: 'Oct 26, 2025',
  },
]
