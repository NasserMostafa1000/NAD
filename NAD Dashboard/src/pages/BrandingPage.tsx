import { useEffect, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { defaultBranding } from '@/data/branding'
import { BrandingForm, type BrandingFormState } from '@/features/branding/BrandingForm'
import { CustomerPreview } from '@/features/branding/CustomerPreview'
import { ownerApi } from '@/lib/api'

function fromApi(data: any): BrandingFormState {
  return {
    cafeName: data.cafe_name ?? defaultBranding.cafeName,
    arabicName: data.arabic_name ?? defaultBranding.arabicName,
    brandColor: data.brand_color ?? defaultBranding.brandColor,
    showPoweredBy: Boolean(data.show_powered_by ?? defaultBranding.showPoweredBy),
    logoUrl: data.logo_url ?? null,
    logoFile: null,
  }
}

function toApi(branding: BrandingFormState) {
  return {
    cafe_name: branding.cafeName,
    arabic_name: branding.arabicName,
    brand_color: branding.brandColor,
    show_powered_by: branding.showPoweredBy,
  }
}

export function BrandingPage() {
  const [branding, setBranding] = useState<BrandingFormState>(defaultBranding)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    ownerApi
      .branding()
      .then((data) => setBranding(fromApi(data)))
      .catch((err: Error) => setError(err.message))
  }, [])

  const handleSave = async () => {
    try {
      let data: any = await ownerApi.updateBranding(toApi(branding))
      if (branding.logoFile) {
        data = await ownerApi.uploadLogo(branding.logoFile)
      }
      if (branding.logoUrl?.startsWith('blob:')) URL.revokeObjectURL(branding.logoUrl)
      setError('')
      setBranding(fromApi(data))
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    }
  }

  return (
    <AdminLayout
      title="Branding"
      subtitle="Logo, name and colour for customer screens and Wallet."
      activeNav="branding"
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(300px,0.85fr)]">
        <div className="space-y-3">
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <BrandingForm value={branding} onChange={setBranding} onSave={handleSave} />
          {saved && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              Branding saved successfully.
            </p>
          )}
        </div>
        <CustomerPreview branding={branding} />
      </div>
    </AdminLayout>
  )
}
