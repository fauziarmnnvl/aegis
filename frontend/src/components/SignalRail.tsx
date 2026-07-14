import { useEffect, useState, useCallback } from 'react'

interface SectionDef {
  id: string
  label: string
}

const SECTIONS: SectionDef[] = [
  { id: 'hero', label: 'Beranda' },
  { id: 'risiko', label: 'Risiko' },
  { id: 'terhubung', label: 'Keterhubungan' },
  { id: 'cara-kerja', label: 'Cara Kerja' },
  { id: 'preview', label: 'Contoh' },
  { id: 'horizon', label: 'Mulai' },
]

const SignalRail = () => {
  const [activeSection, setActiveSection] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const handleScroll = useCallback(() => {
    // Determine active section by viewport position
    const sectionEls = SECTIONS.map((s) => document.getElementById(s.id))
    let active = 0
    for (let i = sectionEls.length - 1; i >= 0; i--) {
      const el = sectionEls[i]
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
        active = i
        break
      }
    }
    setActiveSection(active)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [])

  if (isMobile) return null

  return (
    <nav aria-label="Scroll to section" className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center gap-0">
      {/* Vertical signal track — very thin, inactive */}
      <div className="relative w-px h-[140px] bg-navy/5">
        {/* Active signal segment — only the relevant portion */}
        <div className="absolute left-0 w-full bg-orange-primary transition-all duration-300 ease-out"
          style={{
            top: `${(activeSection / (SECTIONS.length - 1)) * 100}%`,
            height: `${(1 / (SECTIONS.length - 1)) * 100}%`,
            opacity: 0.35,
          }}
        />
      </div>

      {/* Section nodes */}
      <div className="flex flex-col items-center" style={{ marginTop: '-4px' }}>
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => scrollTo(s.id)}
            className="group relative flex items-center justify-center h-[22px] w-6"
            aria-label={`Scroll ke ${s.label}`}
          >
            {/* Node dot */}
            <span className={`block w-1.5 h-1.5 rounded-full transition-all duration-400 ${
              i === activeSection
                ? 'bg-orange-primary shadow-[0_0_6px_rgba(244,58,9,0.3)] scale-125'
                : i < activeSection
                  ? 'bg-navy/20'
                  : 'bg-navy/10'
            }`} />
            {/* Active glow ring */}
            {i === activeSection && (
              <span className="absolute w-3 h-3 rounded-full border border-orange-primary/20 animate-ring-breathe pointer-events-none" />
            )}
            {/* Tooltip label */}
            <span className="absolute right-full mr-3 text-[10px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none
              bg-navy text-white/80 px-2 py-0.5 rounded">
              {s.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}

export default SignalRail
