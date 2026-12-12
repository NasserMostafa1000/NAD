import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { authApi, setToken } from '@/lib/api'
import { demoDefaults, fetchDemoCredentials } from '@/config/demo'

export function LoginForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(demoDefaults.owner.email)
  const [password, setPassword] = useState(demoDefaults.owner.password)
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hint, setHint] = useState('')

  useEffect(() => {
    fetchDemoCredentials().then((demo) => {
      setEmail(demo.owner.email)
      setPassword(demo.owner.password)
      setHint(`Demo: ${demo.owner.email} / ${demo.owner.password}`)
    })
  }, [])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.login(email, password, remember)
      setToken(res.token)
      localStorage.setItem('nad_user', JSON.stringify(res.user))
      navigate(res.user.is_platform_admin ? '/admin' : '/overview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[440px]">
      <h2 className="mb-2 text-4xl font-bold tracking-tight text-nad-ink md:text-[42px]">
        Welcome Back
      </h2>
      <p className="mb-10 text-base text-gray-500">Sign in to your owner account</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 transition focus-within:border-gray-400">
          <Mail size={18} className="shrink-0 text-gray-400" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full border-0 bg-transparent text-base text-nad-ink placeholder:text-gray-400"
            autoComplete="email"
          />
        </label>
        <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 transition focus-within:border-gray-400">
          <Lock size={18} className="shrink-0 text-gray-400" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full border-0 bg-transparent text-base text-nad-ink placeholder:text-gray-400"
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="shrink-0 text-gray-400 hover:text-gray-600"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </label>
        {error && <p className="text-sm font-medium text-[#E31B23]">{error}</p>}
        {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
        <div className="flex items-center justify-between pt-1 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 text-nad-ink">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 accent-[#E31B23]"
            />
            Remember me
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-2xl bg-[#E31B23] py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#c9161d] disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
