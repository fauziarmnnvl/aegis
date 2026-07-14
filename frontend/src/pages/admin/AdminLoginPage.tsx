import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../../services/adminAuthService'

const AdminLoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex w-full">
      <div className="hidden lg:flex w-1/2 bg-navy items-center justify-center">
        <div className="text-center">
          <p className="text-white/40 text-sm uppercase tracking-widest">Aegis</p>
          <p className="text-white/60 text-xs mt-2">Intelligence Workspace</p>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <h1 className="text-h2 text-navy">Masuk</h1>
          <p className="text-sm text-navy-70 mt-1">Akses panel admin Aegis</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs text-navy-70 font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 border border-border rounded-md bg-bg-card text-sm focus:outline-none focus:ring-2 focus:ring-orange-primary/20 focus:border-orange-primary"
                placeholder="admin@aegis.id"
                required
              />
            </div>
            <div>
              <label className="text-xs text-navy-70 font-medium">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 border border-border rounded-md bg-bg-card text-sm focus:outline-none focus:ring-2 focus:ring-orange-primary/20 focus:border-orange-primary"
                placeholder="••••••••"
                required
              />
            </div>
            {error && <p className="text-xs text-orange-primary">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-orange-primary text-white font-semibold rounded-md hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminLoginPage
