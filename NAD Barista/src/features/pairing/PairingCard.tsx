import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { OTPInput } from '@/components/ui/OTPInput'
import { QRCode } from '@/components/ui/QRCode'
import { ApiError, deviceApi, setCachedBootstrap, setDeviceToken } from '@/lib/api'
import { demoDefaults, fetchDemoTablet } from '@/config/demo'

export function PairingCard() {
  const navigate = useNavigate()
  const [code, setCode] = useState(demoDefaults.pairing_code.split(''))
  const [staffPin, setStaffPin] = useState(demoDefaults.staff_pin)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDemoTablet().then((demo) => {
      const chars = demo.pairing_code.padEnd(6, ' ').slice(0, 6).split('')
      setCode(chars.map((c) => c.trim()))
      setStaffPin(demo.staff_pin)
    })
  }, [])

  const pair = async () => {
    const value = code.join('').trim()
    if (value.length !== 6) {
      setError('Enter the 6-character pairing code')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await deviceApi.pair(value)
      setDeviceToken(res.token)
      setCachedBootstrap(res.bootstrap)
      navigate('/orders')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Pairing failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[420px] rounded-[28px] bg-white p-8 shadow-xl">
      <label className="mb-4 block text-lg font-bold text-nad-ink">Pairing Code</label>

      <OTPInput value={code} onChange={setCode} />

      {error && <p className="mt-3 text-sm font-medium text-[#E31B23]">{error}</p>}

      <Button
        variant="dark"
        fullWidth
        className="mt-6 rounded-2xl py-4 text-lg"
        onClick={pair}
        disabled={loading}
      >
        {loading ? 'Pairing…' : 'Pair Tablet'}
      </Button>

      <div className="mt-8 flex items-center gap-5 border-t border-gray-100 pt-7">
        <QRCode size={96} seed={3} className="shrink-0 rounded-md" />
        <div>
          <p className="mb-1.5 text-base font-bold text-nad-ink">Demo tablet</p>
          <p className="text-sm leading-relaxed text-gray-500">
            Code <span className="font-semibold text-nad-ink">{code.join('') || '————'}</span>
            {' · '}PIN <span className="font-semibold text-nad-ink">{staffPin}</span>
          </p>
          <p className="mt-1 text-xs text-gray-400">From API /demo or VITE_DEMO_* env</p>
        </div>
      </div>
    </div>
  )
}
