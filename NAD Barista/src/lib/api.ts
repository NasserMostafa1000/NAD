const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1'

const TOKEN_KEY = 'nad_device_token'
const BOOTSTRAP_KEY = 'nad_device_bootstrap'

export function getDeviceToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setDeviceToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getCachedBootstrap() {
  try {
    return JSON.parse(localStorage.getItem(BOOTSTRAP_KEY) || 'null')
  } catch {
    return null
  }
}

export function setCachedBootstrap(data: unknown) {
  localStorage.setItem(BOOTSTRAP_KEY, JSON.stringify(data))
}

export class ApiError extends Error {
  code: string
  status: number
  meta?: Record<string, unknown>

  constructor(status: number, body: { message?: string; code?: string; meta?: Record<string, unknown> }) {
    super(body.message || `Request failed (${status})`)
    this.status = status
    this.code = body.code || 'error'
    this.meta = body.meta
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getDeviceToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers })
  if (res.status === 204) return undefined as T

  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, body)
  return body as T
}

function idemKey() {
  return crypto.randomUUID()
}

export type DeviceOrder = {
  id: string
  number: string
  status: 'waiting' | 'called' | 'completed' | 'cancelled'
  call_count: number
  linked: boolean
  created_at: string
  first_called_at?: string | null
  last_called_at?: string | null
  qr?: { url: string; expires_at: string }
}

export type Staff = {
  id: string
  name: string
  initial: string
  role: 'barista' | 'shift_manager'
  locked_until?: string | null
}

export type Bootstrap = {
  device: { id: string; code: string; name: string }
  venue: { name: string }
  branch: { id: string; name: string; next_number: string; business_date: string }
  staff: Staff[]
  current_shift: { id: string; staff: Staff; started_at: string } | null
  settings?: { version: number }
}

export const deviceApi = {
  pair: (code: string) =>
    api<{ token: string; device: unknown; bootstrap: Bootstrap }>('/device/pair', {
      method: 'POST',
      body: JSON.stringify({
        code: code.toUpperCase(),
        name: 'Counter tablet',
        platform: 'android',
        model: 'Browser',
        app_version: '1.0.0',
      }),
    }),

  bootstrap: () => api<Bootstrap>('/device/bootstrap'),

  heartbeat: () =>
    api<{ server_time: string; settings_version: number }>('/device/heartbeat', {
      method: 'POST',
      body: JSON.stringify({ app_version: '1.0.0' }),
    }),

  staff: () => api<{ data: Staff[] }>('/device/staff'),

  startShift: (staffId: string, pin: string) =>
    api('/device/shifts', {
      method: 'POST',
      body: JSON.stringify({ staff_id: staffId, pin }),
    }),

  endShift: () => api('/device/shifts/current', { method: 'DELETE' }),

  orders: (scope: 'active' | 'today' = 'active') =>
    api<{ data: DeviceOrder[]; counts: Record<string, number> }>(`/device/orders?scope=${scope}`),

  createOrder: (body: { number?: string; next?: boolean }) =>
    api<DeviceOrder>('/device/orders', {
      method: 'POST',
      headers: { 'Idempotency-Key': idemKey() },
      body: JSON.stringify(body),
    }),

  call: (orderId: string) =>
    api<DeviceOrder>(`/device/orders/${orderId}/call`, {
      method: 'POST',
      headers: { 'Idempotency-Key': idemKey() },
      body: JSON.stringify({}),
    }),

  complete: (orderId: string) =>
    api<DeviceOrder>(`/device/orders/${orderId}/complete`, {
      method: 'POST',
      headers: { 'Idempotency-Key': idemKey() },
      body: JSON.stringify({}),
    }),

  cancel: (orderId: string, reason = 'other') =>
    api<DeviceOrder>(`/device/orders/${orderId}/cancel`, {
      method: 'POST',
      headers: { 'Idempotency-Key': idemKey() },
      body: JSON.stringify({ reason }),
    }),
}
