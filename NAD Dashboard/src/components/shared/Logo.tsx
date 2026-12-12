import nadLogo from '@/assets/nad-logo.png'
import nadLogoLight from '@/assets/nad-logo-light.png'

interface LogoProps {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClass = {
  sm: 'h-8',
  md: 'h-11',
  lg: 'h-14',
}

export function Logo({ variant = 'dark', size = 'md', className = '' }: LogoProps) {
  return (
    <img
      src={variant === 'light' ? nadLogoLight : nadLogo}
      alt="NAD"
      draggable={false}
      className={`w-auto object-contain select-none ${sizeClass[size]} ${className}`}
    />
  )
}
