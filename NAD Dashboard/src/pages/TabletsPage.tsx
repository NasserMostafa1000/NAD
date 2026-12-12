import { useEffect, useState } from 'react'
import { KeyRound, Tablet } from 'lucide-react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ownerApi, type DeviceRow, type PairingCode } from '@/lib/api'

interface BranchOption {
  id: string
  name: string
}

function formatDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function TabletsPage() {
  const [devices, setDevices] = useState<DeviceRow[]>([])
  const [branches, setBranches] = useState<BranchOption[]>([])
  const [branchId, setBranchId] = useState('')
  const [pairing, setPairing] = useState<PairingCode | null>(null)
  const [generating, setGenerating] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const load = () =>
    ownerApi
      .devices()
      .then((res) => setDevices(res.data ?? []))
      .catch((err: Error) => setError(err.message))

  useEffect(() => {
    load()
    ownerApi
      .branches()
      .then((res: any) => {
        const list: any[] = res.branches ?? res.data ?? []
        setBranches(list.map((b) => ({ id: String(b.id), name: String(b.name) })))
      })
      .catch(() => undefined)
  }, [])

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      setPairing(await ownerApi.createPairingCode(branchId || undefined))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate a pairing code')
    } finally {
      setGenerating(false)
    }
  }

  const handleUnpair = async (device: DeviceRow) => {
    if (!window.confirm(`Unpair ${device.name}? It will be signed out and must be paired again.`)) return
    setBusyId(device.id)
    try {
      const updated = await ownerApi.unpairDevice(device.id)
      setDevices((list) => list.map((d) => (d.id === updated.id ? updated : d)))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unpair tablet')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <AdminLayout title="Tablets" subtitle="Pair and manage the tablets running NAD Barista." activeNav="tablets">
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE8E6] text-[#E31B23]">
              <KeyRound size={16} />
            </span>
            <h2 className="text-base font-bold text-nad-ink">Pair a New Tablet</h2>
          </div>

          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {branches.length > 1 && (
              <label className="block md:w-64">
                <span className="mb-1.5 block text-xs font-medium text-gray-500">Branch</span>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-nad-ink"
                >
                  <option value="">First active branch</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="rounded-2xl bg-[#E31B23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c9161d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? 'Generating…' : 'Generate pairing code'}
            </button>
          </div>

          {pairing && (
            <div className="mt-5 rounded-2xl border border-[#F5C9C6] bg-[#FCE8E6] px-4 py-5 text-center">
              <p className="text-xs font-medium text-gray-500">Enter this code on the tablet</p>
              <p className="my-2 select-all font-mono text-5xl font-bold tracking-[0.25em] text-[#E31B23]">
                {pairing.code}
              </p>
              <p className="text-xs text-gray-500">Expires at {formatDate(pairing.expires_at)} · single use</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
          <h2 className="mb-2 text-base font-bold text-nad-ink">Customer Screen (Path B)</h2>
          <p className="mb-3 text-sm text-gray-500">
            Open this URL on a second display. It shows the latest waiting order QR for that branch.
          </p>
          <ul className="space-y-2 text-sm">
            {branches.length === 0 && <li className="text-gray-400">Load branches to see screen links.</li>}
            {branches.map((b) => {
              const url = `${(import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1').replace(/\/api\/v1\/?$/, '')}/screen/${b.id}`
              return (
                <li key={b.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-[#FBF8F6] px-3 py-2">
                  <span className="font-semibold text-nad-ink">{b.name}</span>
                  <a href={url} target="_blank" rel="noreferrer" className="truncate text-[#E31B23] underline">
                    {url}
                  </a>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm lg:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Tablet size={18} className="text-[#E31B23]" />
            <h2 className="text-base font-bold text-[#E31B23]">Your Tablets</h2>
          </div>

          <div className="overflow-x-auto rounded-xl">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="bg-[#F3E6E0] text-[11px] uppercase tracking-wide text-gray-500">
                  <th className="rounded-l-xl px-4 py-3 font-semibold">Tablet</th>
                  <th className="px-4 py-3 font-semibold">Branch</th>
                  <th className="px-4 py-3 font-semibold">Platform</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Last seen</th>
                  <th className="px-4 py-3 font-semibold">Paired</th>
                  <th className="rounded-r-xl px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {devices.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                      No tablets paired yet. Generate a pairing code above.
                    </td>
                  </tr>
                )}
                {devices.map((device) => {
                  const unpaired = Boolean(device.unpaired_at)
                  return (
                    <tr key={device.id} className="border-b border-gray-50 last:border-0">
                      <td className={`px-4 py-3.5 ${unpaired ? 'text-gray-400' : 'text-nad-ink'}`}>
                        <span className="block font-semibold">{device.name}</span>
                        <span className="text-xs text-gray-400">{device.code}</span>
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">{device.branch ?? '—'}</td>
                      <td className="px-4 py-3.5 capitalize text-gray-600">{device.platform}</td>
                      <td className="px-4 py-3.5">
                        {unpaired ? (
                          <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
                            Unpaired
                          </span>
                        ) : device.status === 'online' ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            Online
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Offline
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">{formatDate(device.last_seen_at)}</td>
                      <td className="px-4 py-3.5 text-gray-600">{formatDate(device.paired_at)}</td>
                      <td className="px-4 py-3.5">
                        {unpaired ? (
                          <span className="text-xs text-gray-400">{formatDate(device.unpaired_at)}</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === device.id}
                            onClick={() => handleUnpair(device)}
                            className="rounded-xl border border-[#F5C9C6] bg-white px-3 py-1.5 text-xs font-semibold text-[#E31B23] transition hover:bg-[#FCE8E6] disabled:opacity-50"
                          >
                            Unpair
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
