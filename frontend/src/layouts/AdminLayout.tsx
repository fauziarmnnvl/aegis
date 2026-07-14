import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { isLoggedIn, fetchMe } from '../services/adminAuthService'

const AdminLayout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate('/masuk', { replace: true })
      return
    }
    fetchMe().catch(() => {
      navigate('/masuk', { replace: true })
    })
  }, [])

  if (!isLoggedIn()) return null

  return (
    <div className="min-h-screen bg-bg-base flex">
      <Sidebar />
      <div className="flex-1 ml-60">
        <Topbar />
        <main className="p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
