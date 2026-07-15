import { useRef, useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import AegisField from '../components/AegisField'
import AegisSignalCore from '../components/AegisSignalCore'
import RiskLandscape from '../components/RiskLandscape'
import ConnectedField from '../components/ConnectedField'
import SignalHorizon from '../components/SignalHorizon'
import SignalRail from '../components/SignalRail'
import { GempaSymbol, BanjirSymbol, LongsorSymbol, KarhutlaSymbol, ErupsiSymbol } from '../components/RiskSymbols'

const DISASTERS = [
  { code: 'GEMPA', name: 'Gempa Bumi', color: '#F43A09', Symbol: GempaSymbol, tag: 'Pergeseran dan getaran tanah' },
  { code: 'BANJIR', name: 'Banjir', color: '#1E88E5', Symbol: BanjirSymbol, tag: 'Aliran dan genangan air' },
  { code: 'LONGSOR', name: 'Tanah Longsor', color: '#8D6E63', Symbol: LongsorSymbol, tag: 'Pergerakan massa tanah' },
] as const

const PREVIEW_DATA = [
  {
    name: 'Gempa Bumi',
    score: 72,
    category: 'Tinggi',
    desc: 'Berdasarkan kondisi yang diceritakan, struktur bangunan dan tingkat kerawanan wilayah menjadi faktor utama yang memengaruhi tingkat risiko.',
    perluDiperhatikan: 'Struktur bangunan dan tingkat kerawanan wilayah menjadi faktor utama yang memengaruhi tingkat risiko.',
    sudahMembantu: 'Pengetahuan mitigasi masyarakat menjadi salah satu faktor pendukung.',
    rekomendasi: [
      'Periksa kondisi struktur bangunan.',
      'Kenali jalur evakuasi.',
      'Ikuti simulasi kesiapsiagaan.'
    ]
  },
  {
    name: 'Banjir',
    score: 55,
    category: 'Sedang',
    desc: 'Kedekatan dengan sungai dan kondisi drainase meningkatkan potensi banjir pada wilayah ini.',
    perluDiperhatikan: 'Kedekatan dengan sungai dan kondisi drainase meningkatkan potensi banjir.',
    sudahMembantu: 'Akses menuju lokasi evakuasi cukup baik.',
    rekomendasi: [
      'Bersihkan saluran air.',
      'Siapkan tas siaga.',
      'Ketahui lokasi pengungsian.'
    ]
  },
  {
    name: 'Tanah Longsor',
    score: 84,
    category: 'Sangat Tinggi',
    desc: 'Kemiringan lereng dan kondisi tanah menjadi faktor utama kerawanan longsor tinggi.',
    perluDiperhatikan: 'Kemiringan lereng dan kondisi tanah menjadi faktor utama.',
    sudahMembantu: 'Vegetasi di sekitar lereng membantu mengurangi risiko.',
    rekomendasi: [
      'Hindari pembangunan di lereng curam.',
      'Pantau retakan tanah.',
      'Kenali jalur evakuasi.'
    ]
  }
]

function useInView(ref: React.RefObject<HTMLElement | null>, threshold = 0.2): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.unobserve(el) } }, { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, threshold])
  return inView
}

const LandingPage = () => {
  const [heroEntered, setHeroEntered] = useState(false)
  const [activeSignal, setActiveSignal] = useState(0)
  const [userInteracted, setUserInteracted] = useState(false)

  const connectedRef = useRef<HTMLDivElement>(null)
  const howRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const horizonRef = useRef<HTMLDivElement>(null)

  const connectedInView = useInView(connectedRef, 0.1)
  const howInView = useInView(howRef, 0.15)
  const previewInView = useInView(previewRef, 0.1)
  const horizonInView = useInView(horizonRef, 0.2)

  useEffect(() => { const t = setTimeout(() => setHeroEntered(true), 80); return () => clearTimeout(t) }, [])

  // Auto-cycle
  useEffect(() => {
    if (userInteracted) return
    const timer = setInterval(() => setActiveSignal((p) => (p + 1) % DISASTERS.length), 4500)
    return () => clearInterval(timer)
  }, [userInteracted])

  const handleSignalClick = useCallback((idx: number) => {
    setUserInteracted(true)
    setActiveSignal(idx)
    setTimeout(() => setUserInteracted(false), 8000)
  }, [])

  const handleSignalHover = useCallback((idx: number) => {
    setActiveSignal(idx)
  }, [])

  // Preview stagger
  const [previewStep, setPreviewStep] = useState(0)
  const [selectedPreview, setSelectedPreview] = useState(0)
  const currentPreview = PREVIEW_DATA[selectedPreview]

  useEffect(() => {
    if (!previewInView) { setPreviewStep(0); return }
    setPreviewStep(0)
    const t0 = setTimeout(() => setPreviewStep(1), 50)
    const t1 = setTimeout(() => setPreviewStep(2), 200)
    const t2 = setTimeout(() => setPreviewStep(3), 400)
    const t3 = setTimeout(() => setPreviewStep(4), 600)
    const t4 = setTimeout(() => setPreviewStep(5), 800)
    return () => { clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [previewInView, selectedPreview])

  return (
    <>
      <SignalRail />
      <div className="min-h-screen bg-bg-page overflow-x-hidden">

      {/* ─── Hero ──────────────────────────────────────────── */}
      <section id="hero" className="relative min-h-screen flex items-center">
        {/* Background contour field */}
        <div className="absolute inset-0">
          <AegisField state={heroEntered ? 'ambient' : 'resolved'} variant="discovery" density={6} />
        </div>

        <div className="relative z-10 w-full pt-24 pb-16 md:pb-20">
          <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
            <p className={`text-xs font-semibold text-orange-primary tracking-[0.25em] uppercase mb-8 md:mb-10 ${heroEntered ? 'animate-hero-1' : 'opacity-0'}`}>
              Environmental Risk Intelligence
            </p>

            <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-12">
              {/* Left — headline */}
              <div className="max-w-xl lg:max-w-[50%] relative z-10">
                <h1 className={`text-[clamp(36px,6vw,88px)] font-display font-extrabold leading-[0.9] tracking-tighter text-navy ${heroEntered ? 'animate-hero-2' : 'opacity-0'}`}>
                  Pahami
                  <br />
                  wilayahmu.
                  <br />
                  Kenali yang
                  <br />
                  perlu diantisipasi.
                </h1>
                <p className={`mt-6 text-base md:text-lg text-navy-70 max-w-md leading-relaxed ${heroEntered ? 'animate-hero-3' : 'opacity-0'}`}>
                  Aegis membaca berbagai kondisi di sekitar wilayahmu
                  dan mengubahnya menjadi gambaran risiko yang bisa dipahami.
                </p>
                <Link
                  to="/cek-risiko"
                  className={`inline-flex mt-8 px-6 py-3.5 bg-orange-primary text-white font-semibold rounded-md hover:opacity-90 transition-opacity text-base ${heroEntered ? 'animate-hero-4' : 'opacity-0'}`}
                >
                  Jelajahi Risiko Wilayah
                </Link>
              </div>

              {/* Right — Aegis Signal Core */}
              <div className={`w-full lg:w-[45%] lg:min-h-[420px] relative flex items-center justify-center ${heroEntered ? 'animate-hero-core' : 'opacity-0'}`}>
                <div className="w-full max-w-[380px] lg:max-w-none">
                  <AegisSignalCore entered={heroEntered} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal scroll cue */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <div className="w-px h-8 bg-navy/10 relative">
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-1 h-1 rounded-full bg-orange-primary/40 animate-pulse-subtle" />
          </div>
        </div>
      </section>

      {/* ─── Risk Signals ───────────────────────────────────── */}
      <section id="risiko" className="py-28 md:py-36 relative min-h-[80vh] flex items-center">
        {/* Atmospheric background with crossfade */}
        <div key={activeSignal} className="absolute inset-0 animate-field-fade">
          <AegisField state="ambient" variant="signal" activeIndex={activeSignal} density={5} seed={42} />
        </div>
        <div className="relative z-10 w-full">
          <div className="max-w-5xl mx-auto px-4 md:px-8 lg:px-12">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 md:mb-16 gap-6">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-orange-primary tracking-[0.2em] uppercase mb-3">
                  Risiko yang dapat dinilai
                </p>
                <h2 className="text-h2 text-navy">
                  Setiap wilayah punya karakteristik risiko yang berbeda
                </h2>
              </div>
              <div className="md:text-right flex flex-col md:items-end">
                <p className="text-sm font-medium text-navy-60 italic mb-3 transition-all duration-300">
                  {DISASTERS[activeSignal].tag}
                </p>
                <div className="flex gap-1.5">
                  {DISASTERS.map((_, i) => (
                    <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === activeSignal ? 'w-6 bg-orange-primary' : 'w-1.5 bg-border'}`} />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex overflow-x-auto md:overflow-x-visible pb-8 md:pb-0 snap-x snap-mandatory md:snap-none gap-4 md:gap-6 justify-start md:justify-center [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {DISASTERS.map((d, idx) => {
                const isActive = idx === activeSignal
                const Symbol = d.Symbol
                return (
                  <button
                    key={d.code}
                    onMouseEnter={() => handleSignalHover(idx)}
                    onClick={() => handleSignalClick(idx)}
                    className={`flex-none w-[260px] md:flex-1 md:w-auto snap-center group relative flex flex-col items-center gap-4 p-6 md:p-8 rounded-xl transition-all duration-500 ${
                      isActive
                        ? 'bg-bg-card border border-orange-light/20 shadow-sm'
                        : 'hover:bg-bg-card/40 border border-transparent'
                    }`}
                    aria-pressed={isActive}
                    aria-label={`Pilih ${d.name}`}
                  >
                    {/* Active glow indicator */}
                    {isActive && (
                      <div className="absolute -inset-px rounded-xl pointer-events-none opacity-40"
                        style={{
                          background: `radial-gradient(ellipse at 50% 0%, ${d.color}15, transparent 70%)`,
                        }}
                      />
                    )}
    <div
      className={`transition-all duration-500 ${isActive ? 'scale-110' : 'scale-100 opacity-50 group-hover:opacity-70'}`}
      style={{ color: isActive ? d.color : '#1A1A2E' }}
    >
      <Symbol active={isActive} size={52} />
    </div>
    <span
      className={`text-sm font-semibold transition-all duration-300 ${
        isActive ? '' : 'text-navy-70'
      }`}
      style={{ color: isActive ? d.color : undefined }}
    >
      {d.name}
    </span>
    <div
      className={`h-0.5 w-8 rounded-full transition-all duration-500 ${
        isActive ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: d.color }}
    />
  </button>
)
})}
</div>
</div>
</div>
</section>

{/* ─── Connected Field ──────────────────────────────── */}
<div id="terhubung" ref={connectedRef}>
<ConnectedField inView={connectedInView} />
</div>

{/* ─── How It Works ──────────────────────────────────── */}
<section id="cara-kerja" ref={howRef} className="py-28 md:py-36 relative overflow-hidden">
  {/* Atmospheric background — deep radial glow */}
  <div className="absolute inset-0 pointer-events-none">
    <div className="absolute top-1/3 left-1/4 w-[500px] h-[300px] rounded-full opacity-[0.03]"
      style={{ background: 'radial-gradient(ellipse, #F43A09, transparent)' }} />
    <div className="absolute top-2/3 right-1/4 w-[400px] h-[250px] rounded-full opacity-[0.02]"
      style={{ background: 'radial-gradient(ellipse, #5B8DE5, transparent)' }} />
    {/* Subtle contour decoration */}
    <svg className="absolute inset-0 w-full h-full opacity-[0.015]" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
      <path d="M 0 200 Q 200 180 400 210 T 800 190 T 1200 210" fill="none" stroke="#F43A09" strokeWidth="0.5" />
      <path d="M 0 350 Q 200 330 400 360 T 800 340 T 1200 360" fill="none" stroke="#F43A09" strokeWidth="0.3" />
    </svg>
  </div>

<div className="relative z-10 max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
  <div className="max-w-xl mb-20">
    <p className="text-xs font-semibold text-orange-primary tracking-[0.2em] uppercase mb-3">
      Cara kerja
    </p>
    <h2 className="text-h2 text-navy">
      Tiga langkah menuju gambaran risiko yang lebih jelas
    </h2>
  </div>

  {/* Desktop: horizontal connected journey */}
  <div className="hidden md:grid grid-cols-3 gap-0 relative">
    {/* Connection path — elegant S-curve with traveling signal */}
    <svg className="absolute top-[36px] left-[5%] right-[5%] h-8 z-0" viewBox="0 0 900 32" preserveAspectRatio="none" aria-hidden="true">
      {/* Shadow path (wider, faint) */}
      <path d="M 0 16 Q 150 4 300 12 T 600 8 T 900 16"
        fill="none" stroke="rgba(244,58,9,0.04)" strokeWidth="3" />
      {/* Base path */}
      <path d="M 0 16 Q 150 4 300 12 T 600 8 T 900 16"
        fill="none" stroke="#E8E6E1" strokeWidth="1"
        className={`transition-opacity duration-700 ${howInView ? 'opacity-100' : 'opacity-0'}`} />
      {/* Active signal trace */}
      <path d="M 0 16 Q 150 4 300 12 T 600 8 T 900 16"
        fill="none" stroke="#F43A09" strokeWidth="1"
        strokeDasharray="900" strokeDashoffset={howInView ? '0' : '900'}
        className="transition-all duration-[2000ms] ease-out"
        style={{ opacity: howInView ? 0.3 : 0 }} />
      {/* Traveling signals */}
      {howInView && (<circle r="3" fill="#F43A09" opacity="0.5" className="animate-journey-travel" />)}
      {howInView && (<circle r="1.5" fill="#F43A09" opacity="0.3" className="animate-journey-travel-2" />)}
    </svg>

    {[
      { step: '01', title: 'Pilih wilayah & risiko', desc: 'Tentukan lokasi dan jenis risiko yang ingin kamu pahami.' },
      { step: '02', title: 'Ceritakan kondisi sekitar', desc: 'Jawab beberapa pertanyaan berdasarkan kondisi yang kamu ketahui.' },
      { step: '03', title: 'Pahami hasil & langkah berikutnya', desc: 'Lihat gambaran risiko, alasan di baliknya, dan hal yang dapat dipertimbangkan.' },
    ].map((item, i) => (
      <div key={i} className="relative px-6 z-10" style={{ transitionDelay: `${i * 200}ms` }}>
        <div className={`transition-all duration-700 ease-out ${howInView ? '' : 'opacity-0 translate-y-6'}`}>
          {/* Step circle with layered glow */}
          <div className="relative w-10 h-10 rounded-full border-2 border-orange-primary/30 flex items-center justify-center mb-6 bg-bg-page">
            {howInView && (
              <>
                <div className="absolute inset-[-4px] rounded-full bg-orange-primary/[0.03] animate-ring-breathe" />
                <div className="absolute inset-0 rounded-full bg-orange-primary/5 animate-ring-breathe-2" />
              </>
            )}
            <span className="relative text-xs font-bold text-orange-primary">{item.step}</span>
          </div>
          {/* Connector line to step */}
          <div className="w-1.5 h-1.5 rounded-full bg-orange-primary/30 mb-4" />
          <div className="w-1.5 h-1.5 rounded-full bg-orange-primary/30 mb-4" />
          <h3 className="text-xl font-semibold text-navy mb-3">{item.title}</h3>
          <p className="text-sm text-navy-70 leading-relaxed max-w-xs">{item.desc}</p>
        </div>
      </div>
    ))}
  </div>

  {/* Mobile: vertical journey */}
  <div className="md:hidden space-y-10 relative">
    <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" />
    {[
      { step: '01', title: 'Pilih wilayah & risiko', desc: 'Tentukan lokasi dan jenis risiko yang ingin kamu pahami.' },
      { step: '02', title: 'Ceritakan kondisi sekitar', desc: 'Jawab beberapa pertanyaan berdasarkan kondisi yang kamu ketahui.' },
      { step: '03', title: 'Pahami hasil & langkah berikutnya', desc: 'Lihat gambaran risiko, alasan di baliknya, dan hal yang dapat dipertimbangkan.' },
    ].map((item, i) => (
      <div key={i}
        className={`relative pl-10 transition-all duration-700 ease-out ${howInView ? '' : 'opacity-0 translate-x-4'}`}
        style={{ transitionDelay: `${i * 200}ms` }}>
        <span className="absolute left-[11px] top-0 w-4 h-4 rounded-full bg-orange-primary/20 border-2 border-orange-primary flex items-center justify-center">
          <span className="text-[8px] font-bold text-orange-primary">{item.step}</span>
        </span>
        <h3 className="text-lg font-semibold text-navy mb-1">{item.title}</h3>
        <p className="text-sm text-navy-70">{item.desc}</p>
      </div>
    ))}
  </div>
</div>
</section>

{/* ─── Product Preview ────────────────────────────────── */}
<section id="preview" ref={previewRef} className="py-28 md:py-36 relative bg-bg-card/30 overflow-hidden">

  {/* ── DEPTH LEVEL 1: Large atmospheric zones ──────────── */}
  {/* Warm risk field — left / score area */}
  <div className="absolute left-[-5%] top-[15%] w-[50%] h-[70%] rounded-full opacity-[0.06] pointer-events-none"
    style={{ background: 'radial-gradient(ellipse at 40% 40%, #F43A09, transparent)' }} />

  {/* Neutral analytical field — center */}
  <div className="absolute left-[25%] top-[20%] w-[55%] h-[60%] rounded-full opacity-[0.025] pointer-events-none"
    style={{ background: 'radial-gradient(ellipse at 50% 50%, #5B8DE5, transparent)' }} />

  {/* Green readiness field — right / positive insight area */}
  <div className="absolute right-[5%] bottom-[15%] w-[35%] h-[40%] rounded-full opacity-[0.025] pointer-events-none"
    style={{ background: 'radial-gradient(ellipse at 50% 50%, #68D388, transparent)' }} />

  {/* ── DEPTH LEVEL 2: Regional terrain contours ────────── */}
  <div className="absolute left-0 bottom-0 w-[55%] h-full pointer-events-none opacity-[0.04]">
    <svg className="w-full h-full" viewBox="0 0 700 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* Large irregular contour — bottom left */}
      <path d="M -60 380 Q 80 300 220 340 T 480 310 T 700 370" fill="none" stroke="#F43A09" strokeWidth="0.7" />
      <path d="M -40 420 Q 100 350 240 380 T 500 350 T 700 410" fill="none" stroke="#F43A09" strokeWidth="0.55" />
      <path d="M -20 460 Q 120 400 260 420 T 520 390 T 700 450" fill="none" stroke="#F43A09" strokeWidth="0.4" />
      {/* Mid-level contour — center area */}
      <path d="M 100 180 Q 200 140 340 170 T 580 140 T 700 190" fill="none" stroke="#5B8DE5" strokeWidth="0.35" opacity="0.4" />
      <path d="M 140 220 Q 240 180 380 210 T 600 180 T 700 230" fill="none" stroke="#5B8DE5" strokeWidth="0.25" opacity="0.3" />
      {/* Small contour — right area */}
      <path d="M 420 300 Q 520 270 620 290 T 720 270" fill="none" stroke="#68D388" strokeWidth="0.3" opacity="0.35" />
      {/* Measurement ticks on left edge */}
      <line x1="35" y1="80" x2="35" y2="85" stroke="#1A1A2E" strokeWidth="0.35" opacity="0.06" />
      <line x1="35" y1="160" x2="35" y2="165" stroke="#1A1A2E" strokeWidth="0.35" opacity="0.05" />
      <line x1="35" y1="240" x2="35" y2="245" stroke="#1A1A2E" strokeWidth="0.35" opacity="0.05" />
      <line x1="35" y1="320" x2="35" y2="325" stroke="#1A1A2E" strokeWidth="0.35" opacity="0.04" />
      <line x1="35" y1="400" x2="35" y2="405" stroke="#1A1A2E" strokeWidth="0.35" opacity="0.04" />
      {/* Bottom measurement ticks */}
      <line x1="100" y1="465" x2="100" y2="470" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.04" />
      <line x1="250" y1="465" x2="250" y2="470" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.04" />
      <line x1="400" y1="465" x2="400" y2="470" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.03" />
    </svg>
  </div>

  {/* ── DEPTH LEVEL 3: Micro measurements, nodes, crosshairs ── */}
  <div className="absolute inset-0 pointer-events-none opacity-[0.035]">
    <svg className="w-full h-full" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* Crosshair near score area */}
      <g transform="translate(180, 170)" opacity="0.5">
        <line x1="-4" y1="0" x2="4" y2="0" stroke="#F43A09" strokeWidth="0.35" />
        <line x1="0" y1="-4" x2="0" y2="4" stroke="#F43A09" strokeWidth="0.35" />
      </g>
      {/* Crosshair near warning insight */}
      <g transform="translate(760, 140)" opacity="0.35">
        <line x1="-3" y1="0" x2="3" y2="0" stroke="#F43A09" strokeWidth="0.3" />
        <line x1="0" y1="-3" x2="0" y2="3" stroke="#F43A09" strokeWidth="0.3" />
      </g>
      {/* Crosshair near positive insight */}
      <g transform="translate(780, 270)" opacity="0.3">
        <line x1="-3" y1="0" x2="3" y2="0" stroke="#68D388" strokeWidth="0.3" />
        <line x1="0" y1="-3" x2="0" y2="3" stroke="#68D388" strokeWidth="0.3" />
      </g>
      {/* Sparse data nodes */}
      <circle cx="220" cy="220" r="1.2" fill="#F43A09" opacity="0.5" />
      <circle cx="350" cy="180" r="0.8" fill="#F43A09" opacity="0.35" />
      <circle cx="500" cy="220" r="1" fill="#5B8DE5" opacity="0.4" />
      <circle cx="620" cy="160" r="0.7" fill="#F43A09" opacity="0.3" />
      <circle cx="850" cy="200" r="0.9" fill="#F43A09" opacity="0.25" />
      <circle cx="920" cy="280" r="0.7" fill="#68D388" opacity="0.3" />
      {/* Short measurement segments */}
      <line x1="150" y1="150" x2="155" y2="150" stroke="#F43A09" strokeWidth="0.3" opacity="0.4" />
      <line x1="300" y1="200" x2="304" y2="200" stroke="#5B8DE5" strokeWidth="0.3" opacity="0.3" />
      <line x1="680" y1="180" x2="684" y2="180" stroke="#F43A09" strokeWidth="0.3" opacity="0.25" />
      <line x1="800" y1="250" x2="804" y2="250" stroke="#68D388" strokeWidth="0.3" opacity="0.25" />
      <line x1="950" y1="300" x2="954" y2="300" stroke="#F43A09" strokeWidth="0.3" opacity="0.2" />
    </svg>
  </div>

  {/* ── DEPTH LEVEL 2b: Analysis trajectory — organic path from score → next action ── */}
  <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
    <svg className="w-full h-full" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <path id="analysisPath" d="M 180 180 C 320 120, 480 200, 660 170 C 800 150, 940 240, 1060 290" />
      </defs>
      {/* Static path */}
      <path d="M 180 180 C 320 120, 480 200, 660 170 C 800 150, 940 240, 1060 290"
        fill="none" stroke="#F43A09" strokeWidth="0.5" />
      {/* Traveling signal */}
      {previewInView && (
        <circle r="2" fill="#F43A09" opacity="0.4">
          <animateMotion dur="10s" repeatCount="indefinite">
            <mpath href="#analysisPath" />
          </animateMotion>
        </circle>
      )}
      {/* Local focal response nodes — pulse when signal passes */}
      <circle cx="180" cy="180" r="3" fill="#F43A09" opacity="0.08">
        {previewInView && <animate attributeName="r" values="3;6;3" dur="10s" repeatCount="indefinite" begin="0s" />}
      </circle>
      <circle cx="660" cy="170" r="2.5" fill="#F43A09" opacity="0.06">
        {previewInView && <animate attributeName="r" values="2.5;5;2.5" dur="10s" repeatCount="indefinite" begin="4s" />}
      </circle>
      <circle cx="1060" cy="290" r="2" fill="#F43A09" opacity="0.05">
        {previewInView && <animate attributeName="r" values="2;4;2" dur="10s" repeatCount="indefinite" begin="8s" />}
      </circle>
    </svg>
  </div>

  {/* Coordinate marks */}
  <div className="absolute top-6 right-6 text-[9px] text-navy-20/40 font-mono pointer-events-none select-none hidden md:block tracking-wider">
    S 06° 55' 12" &nbsp; E 107° 36' 24"
  </div>

<div className="relative z-10 max-w-[1200px] mx-auto px-4 md:px-8 lg:px-12">
  <div className="max-w-xl mb-16">
    <p className="text-xs font-semibold text-orange-primary tracking-[0.2em] uppercase mb-3">
      Pengalaman nyata
    </p>
    <h2 className="text-h2 text-navy">
      Yang kamu dapatkan setelah penilaian
    </h2>
  </div>

  <div className="relative">
    <div className={`flex flex-col md:flex-row md:items-center gap-4 mb-8 transition-all duration-700 ${previewStep >= 1 ? '' : 'opacity-0 translate-y-4'}`}>
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4 text-orange-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
        </svg>
        <span className="text-sm font-medium text-navy">Simulasi Hasil</span>
        <span className="text-[10px] text-navy-30 bg-bg-subtle px-2 py-0.5 rounded ml-1 border border-border">Contoh hasil</span>
      </div>
      <div className="flex gap-2">
        {PREVIEW_DATA.map((data, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedPreview(idx)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              selectedPreview === idx
                ? 'bg-orange-primary text-white shadow-sm'
                : 'bg-bg-card border border-border text-navy-60 hover:border-orange-light'
            }`}
          >
            {data.name}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 transition-all duration-500" key={selectedPreview}>
      <div className="lg:col-span-5 lg:row-span-2 space-y-5">
        <div className={`transition-all duration-700 delay-100 ${previewStep >= 1 ? '' : 'opacity-0 translate-y-6'}`}>
          <span className="text-[clamp(48px,6vw,72px)] font-bold text-navy tracking-tight">{currentPreview.score}</span>
          <span className="text-sm text-navy-40 ml-2">/ 100</span>
          <span className="text-xs text-navy-30 ml-3 bg-bg-subtle px-2 py-0.5 rounded">{currentPreview.category}</span>
        </div>
        <div className={`max-w-[260px] transition-all duration-700 delay-200 ${previewStep >= 2 ? '' : 'opacity-0 translate-y-6'}`}>
          <RiskLandscape score={currentPreview.score} category={currentPreview.category} compact />
        </div>
        <div className={`transition-all duration-700 delay-300 ${previewStep >= 3 ? '' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs font-medium text-navy-60 mb-2">Gambaran risiko:</p>
          <p className="text-sm text-navy-70 leading-relaxed">
            {currentPreview.desc}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className={`transition-all duration-700 delay-400 ${previewStep >= 3 ? '' : 'opacity-0 translate-y-6'}`}>
          <div className="p-5 rounded-xl border border-orange-pale/50 bg-orange-pale/30">
            <p className="text-xs font-semibold text-orange-primary mb-1">Perlu diperhatikan</p>
            <p className="text-sm text-navy-70">{currentPreview.perluDiperhatikan}</p>
          </div>
        </div>
        <div className={`transition-all duration-700 delay-500 ${previewStep >= 4 ? '' : 'opacity-0 translate-y-6'}`}>
          <div className="p-5 rounded-xl border border-green-pale/50 bg-green-pale/30">
            <p className="text-xs font-semibold text-green-deep mb-1">Sudah membantu</p>
            <p className="text-sm text-navy-70">{currentPreview.sudahMembantu}</p>
          </div>
        </div>
        <div className={`transition-all duration-700 delay-600 ${previewStep >= 5 ? '' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs font-semibold text-navy mb-2 ml-1">Langkah berikutnya</p>
          <div className="space-y-3">
            {currentPreview.rekomendasi.map((rec, rIdx) => (
              <div key={rIdx} className="flex items-start gap-3 p-4 rounded-xl border border-border bg-bg-card/60">
                <span className="w-5 h-5 rounded-full bg-orange-primary text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{rIdx + 1}</span>
                <p className="text-sm text-navy-70 leading-snug">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</section>

{/* ─── Signal Horizon (CTA only — footer handled by PublicLayout) ── */}
<div id="horizon" ref={horizonRef}>
<SignalHorizon ctaInView={horizonInView} />
</div>
    </div>
    </>
  )
}

export default LandingPage
