import { useEffect, useState } from 'react'
import { AdminLayout } from '@/layouts/AdminLayout'
import { defaultWalletSettings, walletStats as fallbackStats } from '@/data/wallet'
import { WalletStats } from '@/features/wallet/WalletStats'
import { WalletSettingsForm, type WalletFormState } from '@/features/wallet/WalletSettingsForm'
import { WalletCardPreview } from '@/features/wallet/WalletCardPreview'
import { ownerApi } from '@/lib/api'

function fromApiSettings(s: any): WalletFormState {
  return {
    welcomeEn: s?.welcome_en ?? defaultWalletSettings.welcomeEn,
    welcomeAr: s?.welcome_ar ?? defaultWalletSettings.welcomeAr,
    showVisits: Boolean(s?.show_visits ?? defaultWalletSettings.showVisits),
    showLastVisit: Boolean(s?.show_last_visit ?? defaultWalletSettings.showLastVisit),
    showMemberSince: Boolean(s?.show_member_since ?? defaultWalletSettings.showMemberSince),
  }
}

function toApi(settings: WalletFormState) {
  return {
    welcome_en: settings.welcomeEn,
    welcome_ar: settings.welcomeAr,
    show_visits: settings.showVisits,
    show_last_visit: settings.showLastVisit,
    show_member_since: settings.showMemberSince,
  }
}

export function WalletPage() {
  const [settings, setSettings] = useState<WalletFormState>(defaultWalletSettings)
  const [stats, setStats] = useState(fallbackStats as unknown as Array<Record<string, string>>)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    ownerApi
      .wallet()
      .then((data: any) => {
        setSettings(fromApiSettings(data.settings))
        if (data.stats) setStats(data.stats)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  const handleSave = async () => {
    try {
      const data: any = await ownerApi.updateWallet(toApi(settings))
      setSettings(fromApiSettings(data.settings))
      if (data.stats) setStats(data.stats)
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    }
  }

  return (
    <AdminLayout
      title="Wallet Card & Welcome"
      subtitle="Manage the wallet card and welcome message for your customers."
      activeNav="wallet"
    >
      <div className="space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <WalletStats stats={stats as any} />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
          <div className="space-y-3">
            <WalletSettingsForm value={settings} onChange={setSettings} onSave={handleSave} />
            {saved && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                Cards updated successfully.
              </p>
            )}
          </div>
          <WalletCardPreview settings={settings} />
        </div>
      </div>
    </AdminLayout>
  )
}
