import { useRef, useEffect, useState } from 'react'

interface FactorProps {
  label: string
  desc: string
  color: string
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  inView: boolean
  delay: number
  isMobile: boolean
}

const FactorItem = ({ label, desc, color, position, inView, delay, isMobile }: FactorProps) => {
  const base = isMobile
    ? 'flex items-center gap-4'
    : 'absolute flex flex-col'
  const posClass = isMobile ? '' : {
    'top-left': 'top-0 left-0',
    'top-right': 'top-0 right-0',
    'bottom-left': 'bottom-0 left-0',
    'bottom-right': 'bottom-0 right-0',
  }[position]

  return (
    <div
      className={`${base} ${isMobile ? '' : posClass} transition-all duration-700 ease-out ${
        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      style={{ transitionDelay: `${delay}ms`, ...(isMobile ? {} : { maxWidth: '200px' }) }}
    >
      <span className="flex items-center justify-center w-7 h-7 rounded-full border border-white/10 bg-white/5 flex-shrink-0">
        <span className="text-[10px] font-bold text-white/40">
          {position === 'top-left' ? '01' : position === 'top-right' ? '02' : position === 'bottom-left' ? '03' : '04'}
        </span>
      </span>
      <div>
        <p className="text-base font-semibold text-white/90 mb-0.5">{label}</p>
        <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

interface ConnectedFieldProps {
  inView?: boolean
}

const FACTORS = [
  { label: 'Kondisi wilayah', desc: 'Bagaimana karakter area tempatmu berada?', color: '#F43A09', pos: 'top-left' as const },
  { label: 'Lingkungan sekitar', desc: 'Apa yang ada dan terjadi di sekitarmu?', color: '#5B8DE5', pos: 'top-right' as const },
  { label: 'Pengalaman setempat', desc: 'Apa yang pernah kamu lihat atau alami?', color: '#8B7EC8', pos: 'bottom-left' as const },
  { label: 'Kesiapan', desc: 'Seberapa siap jika kondisi berubah?', color: '#68D388', pos: 'bottom-right' as const },
] as const

// Asymmetric bezier paths from each factor position to center (no perfect X)
const PATH_TL = 'M 120 80 C 200 60, 160 180, 240 240'
const PATH_TR = 'M 680 80 C 500 100, 560 220, 240 240'
const PATH_BL = 'M 120 420 C 180 340, 200 260, 240 240'
const PATH_BR = 'M 680 420 C 500 380, 480 300, 240 240'

const ConnectedField = ({ inView = false }: ConnectedFieldProps) => {
  const reduced = useReducedMotion()
  const isMobile = useIsMobile()
  const [activeSignal, setActiveSignal] = useState(0)

  // Sequential signal cycling: 01→center, 02→center, 03→center, 04→center, loop
  useEffect(() => {
    if (!inView || reduced) return
    const timer = setInterval(() => setActiveSignal((p) => (p + 1) % 4), 3500)
    return () => clearInterval(timer)
  }, [inView, reduced])

  const signalPaths = [PATH_TL, PATH_TR, PATH_BL, PATH_BR]
  const signalColors = ['#F43A09', '#5B8DE5', '#8B7EC8', '#68D388']

  return (
    <section className="py-32 md:py-40 relative bg-navy overflow-hidden">
      {/* Atmospheric glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -bottom-20 -right-20 w-[500px] h-[500px] rounded-full opacity-[0.06]"
          style={{ background: 'radial-gradient(circle, #F43A09, transparent)' }} />
        <div className="absolute -top-20 -left-20 w-[400px] h-[400px] rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, #8B7EC8, transparent)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #5B8DE5, transparent)' }} />
      </div>

      {/* Background contour */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]">
        <svg className="w-full h-full" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
          <path d="M 0 200 Q 300 180 600 220 T 1200 200" fill="none" stroke="#FFFFFF" strokeWidth="0.5" />
          <path d="M 0 300 Q 300 280 600 320 T 1200 300" fill="none" stroke="#FFFFFF" strokeWidth="0.3" />
          <path d="M 0 400 Q 300 380 600 420 T 1200 400" fill="none" stroke="#FFFFFF" strokeWidth="0.4" />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 md:px-8 lg:px-12">
        {/* Header */}
        <div className={`max-w-2xl mb-16 md:mb-20 transition-all duration-700 ease-out ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs font-semibold text-orange-primary tracking-[0.2em] uppercase mb-3">
            Gambaran yang lebih utuh
          </p>
          <h2 className="text-[clamp(28px,4vw,44px)] font-display font-extrabold leading-[1.08] tracking-tight text-white mb-4">
            Risiko tidak berdiri sendiri.
          </h2>
          <p className="text-base md:text-lg text-white/50 leading-relaxed max-w-xl">
            Berbagai informasi tentang wilayah, lingkungan, pengalaman, dan kesiapan saling berkaitan untuk membentuk gambaran yang lebih utuh.
          </p>
        </div>

        {isMobile ? (
          /* Mobile: vertical connected sequence */
          <div className="space-y-10 relative">
            <div className="absolute left-[13px] top-2 bottom-2 w-px bg-white/5" />
            {FACTORS.map((f, i) => (
              <div key={i} className={`flex items-start gap-4 pl-8 transition-all duration-700 ${inView ? '' : 'opacity-0 translate-x-4'}`} style={{ transitionDelay: `${i * 150}ms` }}>
                <span className="absolute left-[5px] w-[18px] h-[18px] rounded-full border border-white/10 bg-white/5 flex items-center justify-center flex-shrink-0">
                  <span className="text-[9px] font-bold text-white/30">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <div>
                  <p className="text-base font-semibold text-white/90 mb-0.5">{f.label}</p>
                  <p className="text-xs text-white/40 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
            <div className="pt-6 text-center">
              <div className="w-16 h-16 rounded-full mx-auto mb-4 relative flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-orange-primary/5" />
                <div className="absolute inset-2 rounded-full bg-orange-primary/10" />
                <span className="relative text-[10px] font-semibold text-orange-primary/60 text-center leading-tight">
                  Gambaran<br />lebih utuh
                </span>
              </div>
              <p className="text-xs text-white/30 max-w-xs mx-auto">
                Berbagai kondisi yang saling berkaitan membentuk gambaran yang lebih lengkap.
              </p>
            </div>
          </div>
        ) : (
          /* Desktop: 4 factors around organic central field */
          <div className="relative min-h-[520px]">
            {/* Asymmetric connection paths — no perfect X */}
            <svg className={`absolute inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-1000 ${inView ? 'opacity-100' : 'opacity-0'}`} viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              {/* Path definitions for animateMotion */}
              <defs>
                <path id="signalPath0" d={PATH_TL} />
                <path id="signalPath1" d={PATH_TR} />
                <path id="signalPath2" d={PATH_BL} />
                <path id="signalPath3" d={PATH_BR} />
              </defs>
              {/* Static faded connections */}
              <path d={PATH_TL} fill="none" stroke="#F43A09" strokeWidth="0.5" opacity="0.1" />
              <path d={PATH_TR} fill="none" stroke="#5B8DE5" strokeWidth="0.5" opacity="0.1" />
              <path d={PATH_BL} fill="none" stroke="#8B7EC8" strokeWidth="0.5" opacity="0.08" />
              <path d={PATH_BR} fill="none" stroke="#68D388" strokeWidth="0.5" opacity="0.08" />

              {/* Active signal path — only one at a time, sequential */}
              {inView && !reduced && FACTORS.map((_, i) => (
                <g key={`signal-${i}`} className={activeSignal === i ? '' : 'hidden'}>
                  <path d={signalPaths[i]} fill="none" stroke={signalColors[i]} strokeWidth="1"
                    strokeDasharray="4 100" opacity="0.4" className="animate-connected-signal" />
                  <circle r="2.5" fill={signalColors[i]} opacity="0.5">
                    <animateMotion dur="3.5s" repeatCount="indefinite">
                      <mpath href={`#signalPath${i}`} />
                    </animateMotion>
                  </circle>
                </g>
              ))}
            </svg>

            {/* Four factors */}
            <FactorItem {...FACTORS[0]} position="top-left" inView={inView} delay={100} isMobile={false} />
            <FactorItem {...FACTORS[1]} position="top-right" inView={inView} delay={200} isMobile={false} />
            <FactorItem {...FACTORS[2]} position="bottom-left" inView={inView} delay={300} isMobile={false} />
            <FactorItem {...FACTORS[3]} position="bottom-right" inView={inView} delay={400} isMobile={false} />

            {/* Organic convergence center — not circular, like a topographic field */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <div className={`relative w-44 md:w-52 mx-auto transition-all duration-1000 ease-out ${
                inView ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`} style={{ transitionDelay: '500ms' }}>
                {/* Topographic convergence layers — irregular, field-like */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 208 208" aria-hidden="true">
                  {/* Outer ambient contour */}
                  <path d="M 18 104 C 18 42, 48 22, 104 16 C 160 22, 190 42, 190 104 C 190 166, 160 186, 104 192 C 48 186, 18 166, 18 104"
                    fill="none" stroke="rgba(244,58,9,0.06)" strokeWidth="0.5"
                    className={reduced ? '' : 'animate-contour-drift'} />
                  {/* Mid contour — slightly deformed */}
                  <path d="M 34 104 C 36 58, 62 40, 104 34 C 146 40, 172 58, 174 104 C 172 150, 146 168, 104 174 C 62 168, 36 150, 34 104"
                    fill="none" stroke="rgba(244,58,9,0.09)" strokeWidth="0.6"
                    className={reduced ? '' : 'animate-contour-drift-2'} />
                  {/* Inner irregular contour */}
                  <path d="M 52 104 C 54 70, 74 56, 104 52 C 134 56, 154 70, 156 104 C 154 138, 134 152, 104 156 C 74 152, 54 138, 52 104"
                    fill="none" stroke="rgba(244,58,9,0.14)" strokeWidth="0.7"
                    className={reduced ? '' : 'animate-contour-drift-3'} />
                  {/* Focal zone — not a perfect circle */}
                  <path d="M 76 104 C 78 82, 90 74, 104 72 C 118 74, 130 82, 132 104 C 130 126, 118 134, 104 136 C 90 134, 78 126, 76 104"
                    fill="none" stroke="#F43A09" strokeWidth="0.9" opacity="0.18" />
                  {/* Sparse nodes around focal zone */}
                  <circle cx="90" cy="90" r="1.2" fill="#F43A09" opacity="0.15" />
                  <circle cx="118" cy="82" r="1" fill="#F43A09" opacity="0.12" />
                  <circle cx="120" cy="118" r="0.8" fill="#F43A09" opacity="0.1" />
                  <circle cx="88" cy="120" r="1.4" fill="#F43A09" opacity="0.2" />
                  {/* Focal glow */}
                  <ellipse cx="104" cy="104" rx="16" ry="14" fill="#F43A09" opacity="0.05" filter="url(#focalBlur)" />
                  <circle cx="104" cy="104" r="3" fill="#F43A09" opacity="0.2" />
                </svg>
                {/* Defs for focal blur */}
                <svg height="0" width="0">
                  <defs>
                    <filter id="focalBlur"><feGaussianBlur stdDeviation="4" /></filter>
                  </defs>
                </svg>

                {/* Glow behind center */}
                <div className="absolute inset-[25%] rounded-full bg-orange-primary/8 animate-ring-breathe" />
                <div className="absolute inset-[40%] rounded-full bg-orange-primary/12 animate-ring-breathe-2" />
                {/* Central text */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-semibold text-orange-primary/50 text-center leading-tight tracking-wide">
                    Gambaran<br />lebih utuh
                  </span>
                </div>
              </div>
              <p className={`text-xs text-white/25 max-w-[260px] mx-auto mt-6 transition-all duration-700 delay-700 ${
                inView ? 'opacity-100' : 'opacity-0'
              }`}>
                Berbagai kondisi yang saling berkaitan membentuk gambaran yang lebih lengkap.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return reduced
}

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const check = () => setMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])
  return mobile
}

export default ConnectedField
