import type { WalletFormState } from '@/features/wallet/WalletSettingsForm'
import nadLogoLight from '@/assets/nad-logo-light.png'

interface WalletCardPreviewProps {
  settings: WalletFormState
}

function FakeQr() {
  const cells = [
    [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0],
    [0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1],
    [1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1],
    [0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0],
    [1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1],
  ]

  return (
    <div className="grid gap-0.5 rounded-md bg-white p-2" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
      {cells.flatMap((row, y) =>
        row.map((cell, x) => (
          <span
            key={`${y}-${x}`}
            className={`aspect-square rounded-[1px] ${cell ? 'bg-nad-ink' : 'bg-transparent'}`}
          />
        )),
      )}
    </div>
  )
}

export function WalletCardPreview({ settings }: WalletCardPreviewProps) {
  return (
    <section className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">
        Preview
      </p>

      <div className="mx-auto w-full max-w-[320px]">
        <div className="relative overflow-hidden rounded-[28px] bg-[#9B1218] p-5 text-white shadow-lg">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              background:
                'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.18), transparent 40%), radial-gradient(circle at 10% 90%, rgba(0,0,0,0.25), transparent 45%)',
            }}
          />

          <div className="relative flex items-start justify-between gap-3">
            <img
              src={nadLogoLight}
              alt="Café NAD"
              className="h-8 w-auto object-contain"
              draggable={false}
            />
            {settings.showVisits && (
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/70">
                  Visits
                </p>
                <p className="text-lg font-bold leading-none">3</p>
              </div>
            )}
          </div>

          <div className="relative mt-8 flex items-end justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-1.5 pb-1">
              {settings.showLastVisit && (
                <p className="text-sm text-white/90">Last visit · 8 Nov · #123</p>
              )}
              {settings.showMemberSince && (
                <p className="text-sm text-white/80">Member since · Jan 2025</p>
              )}
              <p className="pt-2 text-xs font-medium text-white/60">Café NAD</p>
            </div>
            <div className="w-[108px] shrink-0">
              <FakeQr />
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-black/5 bg-[#FBF8F6] px-4 py-3 shadow-sm">
          <p className="text-xs font-semibold text-gray-500">Café NAD · nearby</p>
          <p className="mt-1 text-sm font-medium text-nad-ink">
            {settings.welcomeEn || 'Welcome back! Your card is ready.'}
          </p>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-gray-400">
          Card colors and logo come from Branding to keep the card consistent with NAD&apos;s identity.
        </p>
      </div>
    </section>
  )
}
