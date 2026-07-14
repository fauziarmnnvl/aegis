import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { isLoggedIn } from '../services/adminAuthService'

const AdminAuthLayout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    if (isLoggedIn()) {
      navigate('/admin', { replace: true })
    }
  }, [])

  return (
    <div className="min-h-screen bg-bg-base flex">
      <Outlet />
    </div>
  )
}

export default AdminAuthLayout
