import { useEffect, useState } from 'react'

export function useClock(fixed?: { time: string; date: string }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (fixed) return
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [fixed])

  if (fixed) return fixed

  const time = now
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .replace('AM', 'Am')
    .replace('PM', 'Pm')

  const date = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: '2-digit',
  })

  return { time, date }
}
