import coffeeCup from '@/assets/coffee-cup.png'

interface CoffeeCupProps {
  className?: string
  /** Visual size preset for different layouts */
  size?: 'sidebar' | 'login'
}

/**
 * Branded coffee cup illustration.
 * Uses max-height + object-contain so it scales responsively without forcing page scroll.
 */
export function CoffeeCup({ className = '', size = 'sidebar' }: CoffeeCupProps) {
  const sizeClass =
    size === 'login'
      ? 'max-h-[min(42vh,360px)] w-auto max-w-[min(100%,320px)]'
      : 'max-h-[min(22vh,180px)] w-auto max-w-[min(100%,150px)]'

  return (
    <img
      src={coffeeCup}
      alt="NAD coffee cup"
      draggable={false}
      className={`object-contain object-bottom select-none pointer-events-none ${sizeClass} ${className}`}
    />
  )
}
