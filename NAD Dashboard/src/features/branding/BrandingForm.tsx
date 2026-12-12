import { useRef } from 'react'
import { Check, Upload } from 'lucide-react'
import { brandColorPresets } from '@/data/branding'

export interface BrandingFormState {
  cafeName: string
  arabicName: string
  brandColor: string
  showPoweredBy: boolean
  logoUrl: string | null
  /** Newly picked logo, uploaded when saving. */
  logoFile?: File | null
}

interface BrandingFormProps {
  value: BrandingFormState
  onChange: (next: BrandingFormState) => void
  onSave: () => void
}

export function BrandingForm({ value, onChange, onSave }: BrandingFormProps) {
  const fileRef = useRef<HTMLInputElement>(null)

  const set = <K extends keyof BrandingFormState>(key: K, next: BrandingFormState[K]) => {
    onChange({ ...value, [key]: next })
  }

  const handleLogo = (file: File | undefined) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    if (value.logoUrl?.startsWith('blob:')) URL.revokeObjectURL(value.logoUrl)
    onChange({ ...value, logoUrl: url, logoFile: file })
  }

  const isPreset = brandColorPresets.some((c) => c.value.toLowerCase() === value.brandColor.toLowerCase())

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-gray-200 bg-[#FBF8F6]">
          {value.logoUrl ? (
            <img src={value.logoUrl} alt="Logo preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Logo</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-600">
            Square PNG or SVG, at least 512 × 512 px. Shown on customer screens and the Wallet card.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleLogo(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm font-semibold text-nad-ink transition hover:bg-[#FBF8F6]"
          >
            <Upload size={15} />
            Upload logo
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-600">Name shown to customers</span>
          <input
            value={value.cafeName}
            onChange={(e) => set('cafeName', e.target.value)}
            placeholder="Café name"
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-nad-ink"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-600">Arabic name</span>
          <input
            dir="rtl"
            value={value.arabicName}
            onChange={(e) => set('arabicName', e.target.value)}
            placeholder="اسم المقهى"
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-nad-ink"
          />
        </label>

        <div>
          <p className="mb-2.5 text-sm font-medium text-gray-600">Brand colour</p>
          <div className="flex flex-wrap items-center gap-3">
            {brandColorPresets.map((color) => {
              const selected = value.brandColor.toLowerCase() === color.value.toLowerCase()
              return (
                <button
                  key={color.id}
                  type="button"
                  title={color.label}
                  aria-label={color.label}
                  onClick={() => set('brandColor', color.value)}
                  className={`relative size-9 rounded-full transition ${
                    selected ? 'ring-2 ring-offset-2 ring-nad-ink' : ''
                  }`}
                  style={{ backgroundColor: color.value }}
                >
                  {selected && <Check size={14} className="absolute inset-0 m-auto text-white" strokeWidth={3} />}
                </button>
              )
            })}

            <label className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-1.5">
              <span className="text-xs font-medium text-gray-500">Custom</span>
              <input
                value={value.brandColor}
                onChange={(e) => set('brandColor', e.target.value)}
                className={`w-24 border-0 bg-transparent text-sm font-semibold outline-none ${
                  isPreset ? 'text-gray-500' : 'text-nad-ink'
                }`}
              />
              <input
                type="color"
                value={/^#[0-9A-Fa-f]{6}$/.test(value.brandColor) ? value.brandColor : '#6B3A22'}
                onChange={(e) => set('brandColor', e.target.value.toUpperCase())}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                aria-label="Pick custom colour"
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-gray-400">Text on this colour is white, so pick a dark shade.</p>
        </div>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-nad-ink">
          <input
            type="checkbox"
            checked={value.showPoweredBy}
            onChange={(e) => set('showPoweredBy', e.target.checked)}
            className="size-4 rounded border-gray-300 accent-[#0E8367]"
          />
          Show &apos;Powered by NAD&apos; in small text at the bottom.
        </label>

        <button
          type="button"
          onClick={onSave}
          className="w-full rounded-2xl bg-nad-header px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-nad-ink"
        >
          Save branding
        </button>
      </div>
    </section>
  )
}
