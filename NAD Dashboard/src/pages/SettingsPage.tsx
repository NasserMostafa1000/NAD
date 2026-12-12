import { useEffect, useState } from 'react'
import {
  Bell,
  CheckCircle2,
  Languages,
  Mail,
  Phone,
  QrCode,
  ReceiptText,
  ShoppingBag,
  Volume2,
} from 'lucide-react'
import { AdminLayout } from '@/layouts/AdminLayout'
import {
  autoCompleteOptions,
  callAgainOptions,
  defaultSettings,
  orderRestartOptions,
  qrExpiryOptions,
  readySoundOptions,
  screenLanguageOptions,
} from '@/data/settings'
import { SettingsSection } from '@/features/settings/SettingsSection'
import { SettingsRow } from '@/features/settings/SettingsRow'
import { SettingsSelect } from '@/features/settings/SettingsSelect'
import { ownerApi } from '@/lib/api'

type SettingsState = typeof defaultSettings

function fromApi(data: Record<string, unknown>): SettingsState {
  return {
    qrExpiry: String(data.qr_expiry ?? defaultSettings.qrExpiry),
    orderRestart: String(data.order_restart ?? defaultSettings.orderRestart),
    callAgain: String(data.call_again ?? defaultSettings.callAgain),
    autoComplete: String(data.auto_complete ?? defaultSettings.autoComplete),
    readySound: String(data.ready_sound ?? defaultSettings.readySound),
    screenLanguage: String(data.screen_language ?? defaultSettings.screenLanguage),
    offerWallet: Boolean(data.offer_wallet ?? defaultSettings.offerWallet),
    notifyTabletOffline: Boolean(data.notify_tablet_offline ?? defaultSettings.notifyTabletOffline),
    notifyDailySummary: Boolean(data.notify_daily_summary ?? defaultSettings.notifyDailySummary),
    notifyLongWait: Boolean(data.notify_long_wait ?? defaultSettings.notifyLongWait),
  }
}

function toApi(settings: SettingsState) {
  return {
    qr_expiry: settings.qrExpiry,
    order_restart: settings.orderRestart,
    call_again: settings.callAgain,
    auto_complete: settings.autoComplete,
    ready_sound: settings.readySound,
    screen_language: settings.screenLanguage,
    offer_wallet: settings.offerWallet,
    notify_tablet_offline: settings.notifyTabletOffline,
    notify_daily_summary: settings.notifyDailySummary,
    notify_long_wait: settings.notifyLongWait,
  }
}

export function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    ownerApi
      .settings()
      .then((data: any) => setSettings(fromApi(data)))
      .catch((err: Error) => setError(err.message))
  }, [])

  const set = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    try {
      const data = await ownerApi.updateSettings(toApi(settings))
      setSettings(fromApi(data as Record<string, unknown>))
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    }
  }

  return (
    <AdminLayout title="Settings" subtitle="Order & alert settings." activeNav="settings">
      <div className="mx-auto max-w-4xl space-y-4">
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <SettingsSection
          icon={ShoppingBag}
          title="Orders"
          subtitle="Configure how orders and notifications work."
        >
          <SettingsRow icon={QrCode} title="QR stops working after">
            <SettingsSelect
              value={settings.qrExpiry}
              options={qrExpiryOptions}
              onChange={(value) => set('qrExpiry', value)}
            />
          </SettingsRow>
          <SettingsRow icon={ReceiptText} title={'"Next order" number restarts at 1'}>
            <SettingsSelect
              value={settings.orderRestart}
              options={orderRestartOptions}
              onChange={(value) => set('orderRestart', value)}
              className="min-w-[210px]"
            />
          </SettingsRow>
          <SettingsRow icon={Phone} title="Remind barista to call again after">
            <SettingsSelect
              value={settings.callAgain}
              options={callAgainOptions}
              onChange={(value) => set('callAgain', value)}
            />
          </SettingsRow>
          <SettingsRow icon={CheckCircle2} title="Auto-complete called orders after">
            <SettingsSelect
              value={settings.autoComplete}
              options={autoCompleteOptions}
              onChange={(value) => set('autoComplete', value)}
            />
          </SettingsRow>
        </SettingsSection>

        <SettingsSection
          icon={Bell}
          title="Customer alerts"
          subtitle="Manage customer notifications and preferences."
        >
          <SettingsRow icon={Volume2} title="Ready sound">
            <SettingsSelect
              value={settings.readySound}
              options={readySoundOptions}
              onChange={(value) => set('readySound', value)}
            />
          </SettingsRow>
          <SettingsRow icon={Languages} title="Customer screen language">
            <SettingsSelect
              value={settings.screenLanguage}
              options={screenLanguageOptions}
              onChange={(value) => set('screenLanguage', value)}
              className="min-w-[260px]"
            />
          </SettingsRow>
          <label className="flex cursor-pointer items-start gap-3 border-t border-gray-100 pt-4 text-sm text-nad-ink">
            <input
              type="checkbox"
              checked={settings.offerWallet}
              onChange={(e) => set('offerWallet', e.target.checked)}
              className="mt-0.5 size-4 rounded border-gray-300 accent-[#E31B23]"
            />
            <span>Offer &apos;Add card to Wallet&apos; after the customer scans.</span>
          </label>
        </SettingsSection>

        <SettingsSection
          icon={Mail}
          title="Notify me"
          subtitle="Choose when you want to receive notifications."
        >
          <div className="space-y-3">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-nad-ink">
              <input
                type="checkbox"
                checked={settings.notifyTabletOffline}
                onChange={(e) => set('notifyTabletOffline', e.target.checked)}
                className="mt-0.5 size-4 rounded border-gray-300 accent-[#E31B23]"
              />
              <span>When a tablet is offline for more than 60 seconds</span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-nad-ink">
              <input
                type="checkbox"
                checked={settings.notifyDailySummary}
                onChange={(e) => set('notifyDailySummary', e.target.checked)}
                className="mt-0.5 size-4 rounded border-gray-300 accent-[#E31B23]"
              />
              <span>Daily summary email at 11:30 PM</span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-nad-ink">
              <input
                type="checkbox"
                checked={settings.notifyLongWait}
                onChange={(e) => set('notifyLongWait', e.target.checked)}
                className="mt-0.5 size-4 rounded border-gray-300 accent-[#E31B23]"
              />
              <span>When average wait goes above 10 minutes</span>
            </label>
          </div>
        </SettingsSection>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-2xl bg-[#E31B23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c9161d]"
          >
            Save settings
          </button>
          {saved && (
            <p className="text-sm font-medium text-emerald-700">Settings saved successfully.</p>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
