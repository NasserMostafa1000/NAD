/** Defaults for local login — overridden by GET /api/v1/demo when available. */
export type DemoCredentials = {
  owner: { name: string; email: string; password: string }
  admin: { name: string; email: string; password: string }
  tablet?: { pairing_code: string }
  staff?: { pin: string }
}

export const demoDefaults: DemoCredentials = {
  owner: {
    name: import.meta.env.VITE_DEMO_OWNER_NAME ?? 'Sara Ahmed',
    email: import.meta.env.VITE_DEMO_OWNER_EMAIL ?? 'sara@cafenad.test',
    password: import.meta.env.VITE_DEMO_OWNER_PASSWORD ?? 'password',
  },
  admin: {
    name: import.meta.env.VITE_DEMO_ADMIN_NAME ?? 'NAD Admin',
    email: import.meta.env.VITE_DEMO_ADMIN_EMAIL ?? 'admin@nad.test',
    password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD ?? 'password',
  },
}

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1'

export async function fetchDemoCredentials(): Promise<DemoCredentials> {
  try {
    const res = await fetch(`${API_BASE}/demo`, { headers: { Accept: 'application/json' } })
    if (!res.ok) return demoDefaults
    const data = await res.json()
    return {
      owner: {
        name: data.owner?.name ?? demoDefaults.owner.name,
        email: data.owner?.email ?? demoDefaults.owner.email,
        password: data.owner?.password ?? demoDefaults.owner.password,
      },
      admin: {
        name: data.admin?.name ?? demoDefaults.admin.name,
        email: data.admin?.email ?? demoDefaults.admin.email,
        password: data.admin?.password ?? demoDefaults.admin.password,
      },
      tablet: data.tablet,
      staff: data.staff,
    }
  } catch {
    return demoDefaults
  }
}
