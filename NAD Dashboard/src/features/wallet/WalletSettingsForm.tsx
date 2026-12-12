import { Info } from 'lucide-react'

export interface WalletFormState {
  welcomeEn: string
  welcomeAr: string
  showVisits: boolean
  showLastVisit: boolean
  showMemberSince: boolean
}

interface WalletSettingsFormProps {
  value: WalletFormState
  onChange: (next: WalletFormState) => void
  onSave: () => void
}

function CheckboxRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-nad-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 rounded border-gray-300 accent-[#E31B23]"
      />
      {label}
    </label>
  )
}

export function WalletSettingsForm({ value, onChange, onSave }: WalletSettingsFormProps) {
  const set = <K extends keyof WalletFormState>(key: K, next: WalletFormState[K]) => {
    onChange({ ...value, [key]: next })
  }

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-600">
            Welcome message (English)
          </span>
          <input
            value={value.welcomeEn}
            onChange={(e) => set('welcomeEn', e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-nad-ink"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-gray-600">
            Welcome message (Arabic)
          </span>
          <input
            dir="rtl"
            value={value.welcomeAr}
            onChange={(e) => set('welcomeAr', e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-nad-ink"
          />
        </label>

        <div>
          <p className="mb-3 text-sm font-medium text-gray-600">Show on the card</p>
          <div className="space-y-2.5">
            <CheckboxRow
              checked={value.showVisits}
              onChange={(checked) => set('showVisits', checked)}
              label="Number of visits"
            />
            <CheckboxRow
              checked={value.showLastVisit}
              onChange={(checked) => set('showLastVisit', checked)}
              label="Last visit date and order number"
            />
            <CheckboxRow
              checked={value.showMemberSince}
              onChange={(checked) => set('showMemberSince', checked)}
              label="Member since"
            />
          </div>
        </div>

        <p className="flex items-start gap-2 rounded-xl bg-[#F7F5F2] px-3 py-2.5 text-sm text-gray-600">
          <Info size={15} className="mt-0.5 shrink-0 text-gray-400" />
          These details sync with Apple Wallet and Google Wallet after you save.
        </p>

        <button
          type="button"
          onClick={onSave}
          className="w-full rounded-2xl bg-[#E31B23] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c9161d]"
        >
          Save and update all cards
        </button>
      </div>
    </section>
  )
}
