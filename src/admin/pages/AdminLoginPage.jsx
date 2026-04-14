import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../../auth/useAuth'

function AdminLoginPage() {
  const { login, isAuthenticated, isReady } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const target = location.state?.from && location.state.from !== '/admin/login' ? location.state.from : '/admin'

  useEffect(() => {
    if (isReady && isAuthenticated) {
      navigate(target, { replace: true })
    }
  }, [isAuthenticated, isReady, navigate, target])

  if (!isReady) {
    return <div className="mx-auto mt-20 w-full max-w-md rounded-2xl border border-white/10 bg-[var(--bg-glass)]/70 p-6 text-sm text-[var(--text-muted)] backdrop-blur sm:p-8">Checking admin session...</div>
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate(target, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-20 w-full max-w-md rounded-2xl border border-white/10 bg-[var(--bg-glass)]/70 p-6 backdrop-blur sm:p-8">
      <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon-cyan)]">Admin Authentication</p>
      <h1 className="mt-2 font-heading text-3xl text-white">XYZ CMS Login</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">Use admin credentials to manage website content.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input className="input-control" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        <input className="input-control" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required />
        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default AdminLoginPage
