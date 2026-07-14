import { Link } from 'react-router-dom'
import Logo from './Logo'

const NAV = [
  { path: '/', label: 'Beranda' },
  { path: '/panduan', label: 'Panduan' },
  { path: '/riwayat', label: 'Riwayat' },
  { path: '/cek-risiko', label: 'Cek Risiko' },
] as const

interface PublicFooterProps {
  integrated?: boolean
}

const PublicFooter = ({ integrated = false }: PublicFooterProps) => {
  return (
    <footer className={integrated ? 'relative' : 'bg-navy relative'} data-footer="public">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10 md:py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <Logo variant="icon" color="white" height={24} />
            <span className="text-sm font-semibold text-white/80">Aegis</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/40">
            {NAV.map((item) => (
              <Link key={item.path} to={item.path} className="hover:text-white/70 transition-colors">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default PublicFooter
