import { Check, ChefHat, Info } from 'lucide-react'
import type { BrandingFormState } from '@/features/branding/BrandingForm'
import nadLogo from '@/assets/nad-logo.png'

interface CustomerPreviewProps {
  branding: BrandingFormState
}

const steps = [
  { id: 'received', label: 'Order Received', state: 'done' as const },
  { id: 'preparing', label: 'Preparing', state: 'current' as const },
  { id: 'ready', label: 'Ready', state: 'todo' as const },
  { id: 'completed', label: 'Completed', state: 'todo' as const },
]

export function CustomerPreview({ branding }: CustomerPreviewProps) {
  const color = /^#[0-9A-Fa-f]{6}$/.test(branding.brandColor) ? branding.brandColor : '#6B3A22'
  const soft = `${color}1A`
  const logo = branding.logoUrl || nadLogo
  const name = branding.cafeName || 'Café NAD'

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">
        Customer sees
      </p>

      <div className="mx-auto w-full max-w-[300px]">
        <div className="overflow-hidden rounded-[36px] border-[10px] border-nad-ink bg-white shadow-xl">
          <div className="relative min-h-[560px] overflow-hidden px-4 pb-5 pt-6">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage: `url(${logo})`,
                backgroundRepeat: 'repeat',
                backgroundSize: '72px',
                transform: 'rotate(-18deg) scale(1.4)',
              }}
            />

            <div className="relative flex flex-col items-center">
              <img src={logo} alt={name} className="h-10 w-auto object-contain" draggable={false} />
              {(branding.arabicName || name) && (
                <p className="mt-2 text-center text-xs font-medium text-gray-500">
                  {branding.arabicName || name}
                </p>
              )}

              <div
                className="mt-6 flex h-36 w-36 items-center justify-center rounded-full border-[6px] bg-white"
                style={{ borderColor: color }}
              >
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Order</p>
                  <p className="text-2xl font-bold text-nad-ink">#125</p>
                </div>
              </div>

              <h3 className="mt-5 text-center text-xl font-bold text-nad-ink">Being Prepared</h3>
              <p className="mt-1 max-w-[220px] text-center text-xs leading-relaxed text-gray-500">
                Your order is being prepared and will be ready shortly.
              </p>

              <div className="mt-6 w-full px-1">
                <div className="relative flex justify-between">
                  <span className="absolute left-4 right-4 top-3 h-0.5 bg-gray-200" />
                  <span
                    className="absolute left-4 top-3 h-0.5"
                    style={{ width: '28%', backgroundColor: color }}
                  />
                  {steps.map((step) => (
                    <div key={step.id} className="relative z-10 flex w-14 flex-col items-center gap-1.5">
                      <span
                        className={`flex size-6 items-center justify-center rounded-full text-white ${
                          step.state === 'todo' ? 'border-2 border-gray-200 bg-white' : ''
                        }`}
                        style={
                          step.state === 'done'
                            ? { backgroundColor: color }
                            : step.state === 'current'
                              ? { boxShadow: `inset 0 0 0 2px ${color}`, backgroundColor: '#fff' }
                              : undefined
                        }
                      >
                        {step.state === 'done' && <Check size={12} strokeWidth={3} />}
                        {step.state === 'current' && (
                          <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
                        )}
                      </span>
                      <span className="text-center text-[9px] font-medium leading-tight text-gray-500">
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="mt-5 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium"
                style={{ backgroundColor: soft, color }}
              >
                <ChefHat size={14} />
                Preparing since 10:21 AM · Sun 8 Nov
              </div>

              <div
                className="mt-3 flex w-full items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed text-gray-600"
                style={{ backgroundColor: soft }}
              >
                <Info size={14} className="mt-0.5 shrink-0" style={{ color }} />
                You&apos;ll get a notification once your order is ready for pickup.
              </div>

              {branding.showPoweredBy && (
                <p className="mt-5 text-[10px] font-medium tracking-wide text-gray-400">
                  Powered by NAD
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
