import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Users } from 'lucide-react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ownerApi, type StaffMember, type StaffRole } from '@/lib/api'

const roleLabels: Record<StaffRole, string> = {
  barista: 'Barista',
  shift_manager: 'Shift Manager',
}

function formatLocked(iso: string | null) {
  if (!iso) return null
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [role, setRole] = useState<StaffRole>('barista')
  const [pin, setPin] = useState('')
  const [allBranches, setAllBranches] = useState(true)

  const load = () =>
    ownerApi
      .staff()
      .then((res) => setStaff(res.data ?? []))
      .catch((err: Error) => setError(err.message))

  useEffect(() => {
    load()
  }, [])

  const canSubmit = name.trim().length > 0 && /^[0-9]{4}$/.test(pin) && !saving

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setSaving(true)
    try {
      await ownerApi.createStaff({ name: name.trim(), role, pin, all_branches: allBranches })
      setName('')
      setPin('')
      setRole('barista')
      setAllBranches(true)
      setError('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add staff member')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (member: StaffMember) => {
    setBusyId(member.id)
    try {
      const updated = await ownerApi.updateStaff(member.id, { is_active: !member.is_active })
      setStaff((list) => list.map((m) => (m.id === updated.id ? updated : m)))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update staff member')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <AdminLayout title="Staff" subtitle="Baristas and shift managers who sign in on your tablets." activeNav="staff">
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Users size={18} className="text-[#E31B23]" />
            <h2 className="text-base font-bold text-[#E31B23]">Your Staff</h2>
          </div>

          <div className="overflow-x-auto rounded-xl">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
                  <th className="rounded-l-xl px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Branches</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="rounded-r-xl px-4 py-3 font-semibold">Active</th>
                </tr>
              </thead>
              <tbody>
                {staff.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                      No staff yet. Add your first team member below.
                    </td>
                  </tr>
                )}
                {staff.map((member) => {
                  const locked = formatLocked(member.locked_until)
                  return (
                    <tr key={member.id} className="border-b border-gray-50 last:border-0">
                      <td className={`px-4 py-3.5 font-semibold ${member.is_active ? 'text-nad-ink' : 'text-gray-400'}`}>
                        {member.name}
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">{roleLabels[member.role] ?? member.role}</td>
                      <td className="px-4 py-3.5 text-gray-600">
                        {member.all_branches ? 'All branches' : 'Selected branches'}
                      </td>
                      <td className="px-4 py-3.5">
                        {locked ? (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Locked until {locked}
                          </span>
                        ) : member.is_active ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
                            Deactivated
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={member.is_active}
                          aria-label={`${member.is_active ? 'Deactivate' : 'Activate'} ${member.name}`}
                          disabled={busyId === member.id}
                          onClick={() => toggleActive(member)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition disabled:opacity-50 ${
                            member.is_active ? 'bg-[#0E8367]' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block size-5 rounded-full bg-white shadow transition ${
                              member.is_active ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
          <div className="mb-5 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE8E6] text-[#E31B23]">
              <Plus size={16} strokeWidth={2.5} />
            </span>
            <h2 className="text-base font-bold text-nad-ink">Add Staff Member</h2>
          </div>

          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid gap-3 md:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-gray-500">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Layla"
                  maxLength={120}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-nad-ink placeholder:text-gray-400"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-gray-500">Role</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffRole)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-nad-ink"
                >
                  <option value="barista">Barista</option>
                  <option value="shift_manager">Shift Manager</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-gray-500">4-digit PIN</span>
                <input
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="••••"
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm tracking-[0.3em] text-nad-ink placeholder:text-gray-400"
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-sm text-nad-ink">
              <input
                type="checkbox"
                checked={allBranches}
                onChange={(e) => setAllBranches(e.target.checked)}
                className="size-4 rounded border-gray-300 accent-[#0E8367]"
              />
              Can work at all branches
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!canSubmit}
                className="rounded-2xl bg-[#E31B23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c9161d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Adding…' : 'Add Staff Member'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </AdminLayout>
  )
}
