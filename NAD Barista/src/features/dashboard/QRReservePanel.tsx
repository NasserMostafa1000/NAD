import { QRCode } from '@/components/ui/QRCode'

interface QRReservePanelProps {
  orderNumber?: string
}

export function QRReservePanel({ orderNumber = '122' }: QRReservePanelProps) {
  return (
    <div className="flex h-full flex-col items-center rounded-2xl bg-white p-6 text-center shadow-sm">
      <p className="mb-1 text-sm font-semibold text-nad-teal">Show to Customer</p>
      <h2 className="mb-3 text-xl font-bold text-nad-ink">Scan to Reserve a table</h2>
      <p className="mb-5 text-4xl font-extrabold text-nad-ink">#{orderNumber}</p>

      <QRCode size={200} seed={11} className="mb-6 rounded-lg" />

      <ol className="mb-6 space-y-1.5 text-left text-sm text-gray-600">
        <li>
          <span className="font-semibold text-nad-ink">1.</span> Camera Scan
        </li>
        <li>
          <span className="font-semibold text-nad-ink">2.</span> Allow Notifications
        </li>
        <li>
          <span className="font-semibold text-nad-ink">3.</span> Add to wallet
        </li>
      </ol>

      <div className="mt-auto flex items-center gap-2 text-sm text-gray-500">
        <span className="h-2 w-2 rounded-full bg-nad-coral" />
        Waiting for the customer to scan
      </div>
    </div>
  )
}
