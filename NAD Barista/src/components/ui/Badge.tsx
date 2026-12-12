import type { ReactNode } from 'react'

type BadgeTone = 'red' | 'teal' | 'mint' | 'pink' | 'grey' | 'dark'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

const tones: Record<BadgeTone, string> = {
  red: 'bg-nad-coral text-white',
  teal: 'bg-nad-mint text-nad-ink',
  mint: 'bg-[#b8f0d8] text-[#0b6b52]',
  pink: 'bg-[#ffd6db] text-[#c23b4a]',
  grey: 'bg-[#e5e7eb] text-[#6b7280]',
  dark: 'bg-nad-header text-white',
}

export function Badge({ children, tone = 'red', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
