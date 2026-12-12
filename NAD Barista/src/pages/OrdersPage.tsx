import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { NewOrderPanel } from '@/features/dashboard/NewOrderPanel'
import { OrderList } from '@/features/dashboard/OrderList'
import { CancelOrderModal } from '@/features/dashboard/CancelOrderModal'
import { ActiveOrdersPanel } from '@/features/dashboard/ActiveOrdersPanel'
import { StaffPinModal } from '@/features/dashboard/StaffPinModal'
import { offlineOrders } from '@/data/mockOrders'
import type { DashboardTab, Order, StatusFilter } from '@/types'
import {
  ApiError,
  deviceApi,
  getDeviceToken,
  setCachedBootstrap,
  type Bootstrap,
  type DeviceOrder,
} from '@/lib/api'

function mapOrder(o: DeviceOrder): Order {
  const created = o.created_at ? new Date(o.created_at) : new Date()
  const time = created.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return {
    id: o.id,
    number: o.number,
    status: o.status,
    time,
  }
}

export function OrdersPage() {
  const navigate = useNavigate()
  const [online, setOnline] = useState(true)
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [orders, setOrders] = useState<Order[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [bootstrap, setBootstrap] = useState<Bootstrap | null>(null)
  const [selected, setSelected] = useState<Order | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pinError, setPinError] = useState('')
  const [qrUrl, setQrUrl] = useState<string | null>(null)

  const needsShift = Boolean(bootstrap && !bootstrap.current_shift)

  const loadOrders = useCallback(async () => {
    const scope = filter === 'completed' || filter === 'cancelled' ? 'today' : 'active'
    const res = await deviceApi.orders(scope)
    setOrders(res.data.map(mapOrder))
    setCounts(res.counts ?? {})
  }, [filter])

  const refresh = useCallback(async () => {
    if (!getDeviceToken()) {
      navigate('/pair')
      return
    }
    try {
      const boot = await deviceApi.bootstrap()
      setBootstrap(boot)
      setCachedBootstrap(boot)
      await loadOrders()
      setError('')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        navigate('/pair')
        return
      }
      setError(err instanceof Error ? err.message : 'Failed to load')
    }
  }, [loadOrders, navigate])

  useEffect(() => {
    refresh()
    const id = window.setInterval(() => {
      deviceApi.heartbeat().catch(() => undefined)
    }, 30000)
    return () => window.clearInterval(id)
  }, [refresh])

  useEffect(() => {
    if (!getDeviceToken()) return
    loadOrders().catch((err) => setError(err instanceof Error ? err.message : 'Failed to load orders'))
  }, [filter, loadOrders])

  const handleTabChange = (tab: DashboardTab) => {
    if (tab === 'reservations') navigate('/reservations')
  }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      await loadOrders()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Action failed')
    } finally {
      setBusy(false)
    }
  }

  const handleConfirmCancel = () => {
    if (!selected) return
    run(async () => {
      await deviceApi.cancel(selected.id, 'other')
      setCancelOpen(false)
      setSelected(null)
    })
  }

  if (!online) {
    return (
      <DashboardLayout
        online={online}
        onOnlineChange={setOnline}
        activeTab="orders"
        onTabChange={handleTabChange}
        headerVariant="user"
        showConnectionBanner
        beige
      >
        <div className="flex h-full flex-col gap-4">
          <div className="flex-1">
            <ActiveOrdersPanel orders={offlineOrders} />
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout
      online={online}
      onOnlineChange={setOnline}
      activeTab="orders"
      onTabChange={handleTabChange}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-500">
          {bootstrap?.venue?.name ?? 'Venue'} · {bootstrap?.branch?.name ?? 'Branch'}
          {bootstrap?.current_shift?.staff?.name
            ? ` · ${bootstrap.current_shift.staff.name}`
            : ' · no shift'}
        </p>
        {error && <p className="text-sm font-medium text-[#E31B23]">{error}</p>}
      </div>

      {qrUrl && (
        <div className="mb-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          QR ready:{' '}
          <a href={qrUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
            open customer link
          </a>
          <button type="button" className="ml-3 text-emerald-700 underline" onClick={() => setQrUrl(null)}>
            dismiss
          </button>
        </div>
      )}

      <div className="grid h-[calc(100%-2rem)] gap-4 lg:grid-cols-[280px_1fr]">
        <NewOrderPanel
          nextOrderNumber={bootstrap?.branch?.next_number ?? '—'}
          busy={busy || needsShift}
          onAddOrder={(number) =>
            run(async () => {
              const order = await deviceApi.createOrder({ number })
              if (order.qr?.url) setQrUrl(order.qr.url)
              const boot = await deviceApi.bootstrap()
              setBootstrap(boot)
            })
          }
          onNextOrder={() =>
            run(async () => {
              const order = await deviceApi.createOrder({ next: true })
              if (order.qr?.url) setQrUrl(order.qr.url)
              const boot = await deviceApi.bootstrap()
              setBootstrap(boot)
            })
          }
        />
        <OrderList
          orders={orders}
          counts={counts}
          filter={filter}
          onFilterChange={setFilter}
          onSelectOrder={(order) => {
            setSelected(order)
            setCancelOpen(true)
          }}
          onCallOrder={(order) => run(async () => { await deviceApi.call(order.id) })}
          onCompleteOrder={(order) => run(async () => { await deviceApi.complete(order.id) })}
          selectedId={selected?.id}
          mode="orders"
        />
      </div>

      <CancelOrderModal
        open={cancelOpen}
        orderNumber={selected?.number ?? '—'}
        onClose={() => {
          setCancelOpen(false)
          setSelected(null)
        }}
        onConfirm={handleConfirmCancel}
      />

      <StaffPinModal
        open={needsShift}
        staff={bootstrap?.staff ?? []}
        error={pinError}
        onSubmit={async (staffId, pin) => {
          setPinError('')
          try {
            await deviceApi.startShift(staffId, pin)
            await refresh()
          } catch (err) {
            setPinError(err instanceof ApiError ? err.message : 'Invalid PIN')
          }
        }}
      />
    </DashboardLayout>
  )
}
