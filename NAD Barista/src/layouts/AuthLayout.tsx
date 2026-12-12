import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-nad-dark px-6 py-10">
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </div>
  )
}
