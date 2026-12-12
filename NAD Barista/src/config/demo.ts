/** Defaults for pairing / PIN — overridden by GET /api/v1/demo when available. */
export type DemoTablet = {
  pairing_code: string
  staff_pin: string
  venue_name?: string
}

export const demoDefaults: DemoTablet = {
  pairing_code: (import.meta.env.VITE_DEMO_PAIRING_CODE ?? '4F7K29').toUpperCase(),
  staff_pin: import.meta.env.VITE_DEMO_STAFF_PIN ?? '1234',
}

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1'

export async function fetchDemoTablet(): Promise<DemoTablet> {
  try {
    const res = await fetch(`${API_BASE}/demo`, { headers: { Accept: 'application/json' } })
    if (!res.ok) return demoDefaults
    const data = await res.json()
    return {
      pairing_code: String(data.tablet?.pairing_code ?? demoDefaults.pairing_code).toUpperCase(),
      staff_pin: String(data.staff?.pin ?? demoDefaults.staff_pin),
      venue_name: data.venue?.name_en,
    }
  } catch {
    return demoDefaults
  }
}
