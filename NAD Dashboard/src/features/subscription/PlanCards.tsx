import { Link } from 'react-router-dom'
import { Crown, Store } from 'lucide-react'
import { subscriptionPlans } from '@/data/subscription'

const icons = {
  store: Store,
  crown: Crown,
  basic: Store,
  branded: Crown,
} as const

export type PlanCard = {
  id: string
  name: string
  price: string
  unit: string
  current: boolean
  features: string[]
  cta: string
  ctaTone?: string
  cta_tone?: string
  icon?: keyof typeof icons
}

export function PlanCards({ plans }: { plans?: PlanCard[] }) {
  const rows: PlanCard[] = plans?.length
    ? plans.map((p) => ({
        ...p,
        icon: (p.icon ?? (p.id === 'branded' ? 'crown' : 'store')) as keyof typeof icons,
        ctaTone: p.ctaTone ?? p.cta_tone ?? (p.current ? 'primary' : 'outline'),
      }))
    : (subscriptionPlans as unknown as PlanCard[])

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      {rows.map((plan) => {
        const Icon = icons[plan.icon ?? 'store'] ?? Store
        const tone = plan.ctaTone ?? plan.cta_tone ?? 'outline'
        return (
          <article
            key={plan.id}
            className={`relative rounded-2xl border p-5 shadow-sm ${
              plan.current
                ? 'border-[#F5C9C6] bg-gradient-to-br from-[#FFF7F5] to-[#FCE8E6]'
                : 'border-black/5 bg-white'
            }`}
          >
            {plan.current && (
              <span className="absolute right-4 top-4 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Your plan
              </span>
            )}

            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#E31B23] shadow-sm">
              <Icon size={22} />
            </div>

            <h2 className="text-xl font-bold text-nad-ink">{plan.name}</h2>
            <p className="mt-1 text-sm text-gray-600">
              <span className="text-lg font-bold text-nad-ink">{plan.price}</span>{' '}
              {plan.unit}
            </p>

            <ul className="mt-5 space-y-2.5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-gray-600">
                  <span
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                      plan.current ? 'bg-nad-ink' : 'bg-[#E31B23]'
                    }`}
                  />
                  {feature}
                </li>
              ))}
            </ul>

            {tone === 'primary' ? (
              <Link
                to="/branches"
                className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-[#E31B23] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c9161d]"
              >
                {plan.cta}
              </Link>
            ) : (
              <button
                type="button"
                className="mt-6 w-full rounded-2xl border border-nad-ink/80 bg-white px-4 py-2.5 text-sm font-semibold text-nad-ink transition hover:bg-[#FBF8F6]"
              >
                {plan.cta}
              </button>
            )}
          </article>
        )
      })}
    </section>
  )
}
