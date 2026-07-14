import { useEffect, useState, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'

const NAV = [
  { path: '/', label: 'Beranda' },
  { path: '/panduan', label: 'Panduan' },
  { path: '/riwayat', label: 'Riwayat' },
] as const

const PublicNavbar = () => {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const handleScroll = useCallback(() => {
    setScrolled(window.scrollY > 40)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const isLanding = location.pathname === '/'
  const navScrolledOpacity = scrolled ? 'bg-bg-base/80' : (isLanding ? 'bg-bg-base/30' : 'bg-bg-base/50')

  const containerClasses = `fixed top-3 md:top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] md:w-[calc(100%-3rem)] max-w-[1200px] transition-all duration-300`

  const barClasses = `w-full rounded-xl border backdrop-blur-xl shadow-lg transition-all duration-300 flex items-center justify-between px-4 ${
    scrolled
       ? 'h-11 bg-bg-base/85 border-border/40 shadow-[0_1px_12px_rgba(26,26,46,0.04)]'
      : `h-12 ${navScrolledOpacity} border-border/20 shadow-[0_2px_20px_rgba(26,26,46,0.02)]`
  }`

  return (
    <header className={containerClasses} data-navbar="public">
      <div className={barClasses}>
        {/* Left — Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <Logo variant="full" height={scrolled ? 20 : 22} />
          {/* Micro green dot — desktop only, tooltip on hover */}
          <span className="hidden lg:inline-flex relative group">
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inset-0 rounded-full bg-green-primary/40 animate-ping" style={{ animationDuration: '3s' }} />
              <span className="relative rounded-full bg-green-primary w-1.5 h-1.5" />
            </span>
            <span className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2 py-0.5 text-[9px] font-medium text-white bg-navy/90 rounded border border-white/10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              Online
            </span>
          </span>
        </Link>

        {/* Center — Navigation (desktop) */}
        <nav className="hidden md:flex items-center gap-0.5">
          {NAV.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative px-3 py-1.5 text-sm transition-all duration-300 rounded-md ${
                  isActive
                    ? 'text-orange-primary font-semibold'
                    : 'text-navy-60 hover:text-navy hover:bg-bg-subtle/40'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-orange-primary/80" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Right — CTA + Mobile toggle */}
        <div className="flex items-center gap-2">
          <Link
            to="/cek-risiko"
            className="px-3.5 py-1.5 bg-orange-primary text-white text-xs md:text-sm font-semibold rounded-lg hover:bg-orange-primary/90 active:bg-orange-primary/80 transition-all duration-200 shadow-[0_0_0_rgba(244,58,9,0)] hover:shadow-[0_0_16px_rgba(244,58,9,0.15)]"
          >
            Cek Risiko
          </Link>

          {/* Mobile menu toggle (React state) */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg hover:bg-bg-subtle/50 transition-colors"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4.5 h-4.5 text-navy">
              {menuOpen ? (
                <>
                  <line x1="4" y1="4" x2="16" y2="16" />
                  <line x1="16" y1="4" x2="4" y2="16" />
                </>
              ) : (
                <>
                  <line x1="3" y1="5" x2="17" y2="5" />
                  <line x1="3" y1="10" x2="17" y2="10" />
                  <line x1="3" y1="15" x2="17" y2="15" />
                </>
              )}
            </svg>
          </button>

          {/* Mobile menu dropdown */}
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl border border-border/40 shadow-xl py-2 z-50">
                {NAV.map((item) => {
                  const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                        isActive ? 'text-orange-primary font-semibold bg-orange-pale/30' : 'text-navy-70 hover:text-navy hover:bg-bg-subtle'
                      }`}
                    >
                      {isActive && <span className="w-1 h-1 rounded-full bg-orange-primary/80 flex-shrink-0" />}
                      {item.label}
                    </Link>
                  )
                })}
                <div className="border-t border-border/30 my-1" />
                <Link
                  to="/cek-risiko"
                  className="block px-4 py-2.5 text-sm font-semibold text-orange-primary hover:bg-orange-pale/30 transition-colors"
                >
                  Cek Risiko
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default PublicNavbar
