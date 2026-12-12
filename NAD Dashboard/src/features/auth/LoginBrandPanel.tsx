import { Logo } from '@/components/shared/Logo'
import { CoffeeCup } from '@/components/shared/CoffeeCup'

export function LoginBrandPanel() {
  return (
    <aside className="relative flex h-auto max-h-none min-h-[380px] flex-col overflow-hidden bg-nad-login px-8 pb-4 pt-10 lg:h-screen lg:min-h-0 lg:px-12 lg:pb-6 lg:pt-12 xl:px-16">
      <div
        className="pointer-events-none absolute inset-y-0 -right-16 hidden w-32 bg-nad-login lg:block"
        style={{ borderRadius: '0 55% 55% 0 / 0 50% 50% 0' }}
        aria-hidden
      />

      <Logo variant="dark" size="md" className="relative z-10 mb-8 shrink-0 lg:mb-12" />

      <div className="relative z-10 max-w-md shrink-0">
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-nad-ink md:text-4xl">
          Owner Admin Portal
        </h1>
        <p className="text-base leading-relaxed text-gray-500 md:text-lg">
          Manage your branches, tablets,{' '}
          <span className="relative inline-block">
            orders
            <span className="absolute -bottom-0.5 left-0 h-[3px] w-full rounded-full bg-[#E31B23]" />
          </span>
          , and menu from one place.
        </p>
      </div>

      <div className="relative z-10 mt-6 flex min-h-0 flex-1 items-end justify-center lg:mt-auto">
        <CoffeeCup size="login" />
      </div>
    </aside>
  )
}
