import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function LoginPage() {
  const nav = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('enrollment@darshan.ac.in')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await login(email.trim(), password)
      nav('/', { replace: true })
    } catch (err) {
      setError('Could not sign in. Double-check your email/password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: '40px auto' }}>
        <h2 style={{ marginBottom: 8 }}>Clinic Queue</h2>
        <div className="muted" style={{ marginBottom: 16 }}>
          Sign in to continue.
        </div>

        <form onSubmit={onSubmit} className="row" style={{ gap: 10 }}>
          <div style={{ width: '100%' }}>
            <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
              Email
            </div>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div style={{ width: '100%' }}>
            <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
              Password
            </div>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error ? (
            <div className="card" style={{ width: '100%', borderColor: 'rgba(239,68,68,.45)' }}>
              {error}
            </div>
          ) : null}

          <button className="btn primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}

