const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1'

function getToken() {
  return localStorage.getItem('nad_token')
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('nad_token', token)
  else localStorage.removeItem('nad_token')
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message || `Request failed (${res.status})`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export type StaffRole = 'barista' | 'shift_manager'

export interface StaffMember {
  id: string
  name: string
  role: StaffRole
  is_active: boolean
  all_branches: boolean
  locked_until: string | null
}

export interface DeviceRow {
  id: string
  code: string
  name: string
  platform: string
  status: 'online' | 'offline'
  branch: string | null
  last_seen_at: string | null
  paired_at: string | null
  unpaired_at: string | null
}

export interface PairingCode {
  code: string
  expires_at: string
  branch_id: string
}
export const authApi = {
  login: (email: string, password: string, remember = false) =>
    api<{ token: string; user: { name: string; email: string; role: string; is_platform_admin: boolean }; venue: unknown }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password, remember }) },
    ),
  me: () => api('/auth/me'),
  logout: () => api('/auth/logout', { method: 'POST' }),
}

export const ownerApi = {
  overview: () => api('/owner/overview'),
  orders: (params: Record<string, string> = {}) => {
    const q = new URLSearchParams(params).toString()
    return api<{ data: unknown[] }>(`/owner/orders${q ? `?${q}` : ''}`)
  },
  branches: () => api('/owner/branches'),
  createBranch: (body: { name: string; location?: string; code?: string }) =>
    api('/owner/branches', { method: 'POST', body: JSON.stringify(body) }),
  settings: () => api('/owner/settings'),
  updateSettings: (body: Record<string, unknown>) =>
    api('/owner/settings', { method: 'PUT', body: JSON.stringify(body) }),
  branding: () => api('/owner/branding'),
  updateBranding: (body: Record<string, unknown>) =>
    api('/owner/branding', { method: 'PUT', body: JSON.stringify(body) }),
  wallet: () => api('/owner/wallet'),
  updateWallet: (body: Record<string, unknown>) =>
    api('/owner/wallet', { method: 'PUT', body: JSON.stringify(body) }),
  subscription: () => api('/owner/subscription'),
  staff: () => api<{ data: StaffMember[] }>('/owner/staff'),
  createStaff: (body: { name: string; role: StaffRole; pin: string; all_branches?: boolean }) =>
    api<StaffMember>('/owner/staff', { method: 'POST', body: JSON.stringify(body) }),
  updateStaff: (
    id: string,
    body: Partial<{ name: string; role: StaffRole; pin: string; is_active: boolean; all_branches: boolean }>,
  ) => api<StaffMember>(`/owner/staff/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  devices: () => api<{ data: DeviceRow[] }>('/owner/devices'),
  unpairDevice: (id: string) =>
    api<DeviceRow>(`/owner/devices/${encodeURIComponent(id)}/unpair`, { method: 'POST' }),
  createPairingCode: (branchId?: string) =>
    api<PairingCode>('/owner/pairing-codes', {
      method: 'POST',
      body: JSON.stringify(branchId ? { branch_id: branchId } : {}),
    }),
  uploadLogo: (file: File) => {
    const form = new FormData()
    form.append('logo', file)
    return api<{ logo_url: string | null }>('/owner/branding/logo', { method: 'POST', body: form })
  },
}

export const adminApi = {
  overview: () => api('/admin/overview'),
  venues: () => api<{ data: unknown[] }>('/admin/venues'),
}
