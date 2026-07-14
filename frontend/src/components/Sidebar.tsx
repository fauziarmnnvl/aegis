import { NavLink, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import { logout } from '../services/adminAuthService'

const navItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Basis Pengetahuan', path: '/admin/pengetahuan' },
  { label: 'Data Wilayah', path: '/admin/wilayah' },
  { label: 'Data Penilaian', path: '/admin/penilaian' },
  { label: 'Profil', path: '/admin/profil' },
]

const Sidebar = () => {
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/masuk')
  }

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-60 bg-navy text-white flex flex-col z-40">
      <div className="h-16 flex items-center px-5 border-b border-white/10">
        <Logo variant="icon" color="white" height={28} />
        <span className="ml-3 text-sm font-bold tracking-tight">Aegis</span>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-md transition-colors ${
                isActive
                  ? 'bg-white/10 text-white font-semibold'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-5 py-4 border-t border-white/10 space-y-3">
        <button onClick={handleLogout} className="w-full text-left text-xs text-white/30 hover:text-white/60 transition-colors">
          Keluar
        </button>
        <p className="text-xs text-white/20">Aegis v1.0</p>
      </div>
    </aside>
  )
}

export default Sidebar
