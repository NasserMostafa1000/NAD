import { LoginBrandPanel } from '@/features/auth/LoginBrandPanel'
import { LoginForm } from '@/features/auth/LoginForm'

export function LoginPage() {
  return (
    <div className="grid min-h-0 overflow-hidden bg-white lg:h-screen lg:grid-cols-[minmax(300px,42%)_1fr]">
      <LoginBrandPanel />
      <section className="flex items-center justify-center overflow-y-auto px-6 py-10 lg:h-screen lg:overflow-hidden lg:px-16">
        <LoginForm />
      </section>
    </div>
  )
}
