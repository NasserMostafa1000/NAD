import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'teal' | 'ghost' | 'dark' | 'disabled'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  children: ReactNode
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-nad-coral text-white hover:brightness-95',
  secondary: 'bg-white text-nad-ink border border-gray-300 hover:bg-gray-50',
  danger: 'bg-nad-red text-white hover:brightness-95',
  teal: 'bg-nad-teal text-white hover:brightness-95',
  ghost: 'bg-transparent text-nad-ink',
  dark: 'bg-nad-ink text-white hover:brightness-110',
  disabled: 'bg-[#d9d9d9] text-white cursor-not-allowed',
}

export function Button({
  variant = 'primary',
  children,
  fullWidth,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const resolved = disabled ? 'disabled' : variant

  return (
    <button
      disabled={disabled}
      className={`
        inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5
        text-base font-semibold transition active:scale-[0.99]
        ${fullWidth ? 'w-full' : ''}
        ${variants[resolved]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}
