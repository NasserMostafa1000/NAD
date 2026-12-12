import { Logo } from '@/components/shared/Logo'

export function PairingInstructions() {
  return (
    <div className="flex max-w-md flex-col justify-center text-white">
      <Logo variant="light" size="lg" className="mb-14" />

      <h1 className="mb-8 text-4xl font-bold leading-tight tracking-tight">
        Set Up This Tablet
        <br />
        For Your Branch
      </h1>

      <ol className="space-y-5 text-[17px] leading-relaxed text-white/90">
        <li>
          <span className="font-semibold">1_</span> Open the owner dashboard
        </li>
        <li>
          <span className="font-semibold">2_</span> Tap{' '}
          <span className="font-bold">pair new tablet</span> on the branch
        </li>
        <li>
          <span className="font-semibold">3_</span> Type the 6 character code here , or
          scan this QR code with the owner&apos;s phone
        </li>
      </ol>
    </div>
  )
}
