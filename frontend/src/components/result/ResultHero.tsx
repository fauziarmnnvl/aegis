import { useEffect, useState, useRef } from 'react'
import AegisField from '../AegisField'
import { normalizeRiskCategory, type Region, type RiskCategoryName, type Finding, type RiskCategoryDetail } from '../../types'
import { formatRegionName } from '../../utils/presenters'

// ── Colour palette ───────────────────────────────────────────────────────────
const RING: Record<RiskCategoryName, {
  stroke: string; glow: string
  bg: string; text: string; dot: string
}> = {
  'Rendah':        { stroke: '#16A34A', glow: 'rgba(22,163,74,0.14)',  bg: 'bg-green-50  border-green-200', text: 'text-green-700', dot: 'bg-green-500' },
  'Sedang':        { stroke: '#D97706', glow: 'rgba(217,119,6,0.14)',  bg: 'bg-amber-50  border-amber-200', text: 'text-amber-700', dot: 'bg-amber-500' },
  'Tinggi':        { stroke: '#EA580C', glow: 'rgba(234,88,12,0.16)',  bg: 'bg-orange-50 border-orange-200', text: 'text-orange-700', dot: 'bg-orange-500' },
  'Sangat Tinggi': { stroke: '#DC2626', glow: 'rgba(220,38,38,0.16)',  bg: 'bg-red-50    border-red-200',    text: 'text-red-700',    dot: 'bg-red-500' },
}

const AMBIENT_PALETTE: Record<RiskCategoryName, {
  glowTL: string; glowBR: string; glowC: string;
  p1: string; p2: string; p3: string;
}> = {
  'Rendah': {
    glowTL: 'bg-orange-primary/[0.12]', glowBR: 'bg-green-primary/[0.10]', glowC: 'bg-green-pale/[0.15]',
    p1: 'bg-risk-low/40', p2: 'bg-green-primary/30', p3: 'bg-navy/30'
  },
  'Sedang': {
    glowTL: 'bg-orange-primary/[0.12]', glowBR: 'bg-orange-light/[0.10]', glowC: 'bg-risk-med/[0.15]',
    p1: 'bg-risk-med/40', p2: 'bg-orange-light/30', p3: 'bg-navy/30'
  },
  'Tinggi': {
    glowTL: 'bg-orange-primary/[0.12]', glowBR: 'bg-orange-primary/[0.10]', glowC: 'bg-orange-light/[0.15]',
    p1: 'bg-risk-high/40', p2: 'bg-orange-primary/30', p3: 'bg-navy/30'
  },
  'Sangat Tinggi': {
    glowTL: 'bg-orange-primary/[0.12]', glowBR: 'bg-risk-high/[0.10]', glowC: 'bg-risk-vhigh/[0.15]',
    p1: 'bg-risk-vhigh/40', p2: 'bg-risk-high/30', p3: 'bg-navy/30'
  },
}


// ── Count-up hook ────────────────────────────────────────────────────────────
function useCountUp(target: number, ms: number, active: boolean): number {
  const [val, setVal] = useState(0)
  const raf = useRef<number | null>(null)
  const t0 = useRef<number | null>(null)

  useEffect(() => {
    if (!active) return
    t0.current = null
    const tick = (now: number) => {
      if (!t0.current) t0.current = now
      const p = Math.min((now - t0.current) / ms, 1)
      setVal(Math.round((1 - Math.pow(1 - p, 3)) * target))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => { if (raf.current !== null) cancelAnimationFrame(raf.current) }
  }, [target, ms, active])

  return val
}

// ── Risk Ring ────────────────────────────────────────────────────────────────
function RiskRing({ score, category, animate }: {
  score: number; category: RiskCategoryName; animate: boolean
}) {
  const R = 90, SW = 10, SIZE = (R + SW) * 2
  const C = 2 * Math.PI * R
  const dash = Math.min(score / 100, 1) * C
  const { stroke, glow } = RING[category]
  const num = useCountUp(Math.round(score), 1200, animate)

  return (
    <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
      {/* glow */}
      <div className="absolute rounded-full pointer-events-none"
        style={{ inset: -16, background: `radial-gradient(circle, ${glow} 0%, transparent 65%)`, filter: 'blur(24px)' }} />

      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={SIZE/2} cy={SIZE/2} r={R}
          fill="none" stroke="rgba(15,28,63,0.06)" strokeWidth={SW} strokeLinecap="round" />
        <circle cx={SIZE/2} cy={SIZE/2} r={R}
          fill="none" stroke={stroke} strokeWidth={SW} strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={animate ? C - dash : C}
          style={{
            transition: animate ? 'stroke-dashoffset 1.4s cubic-bezier(0.22,1,0.36,1)' : 'none',
            filter: `drop-shadow(0 0 8px ${stroke}55)`,
          }} />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-black text-navy leading-none tabular-nums"
          style={{ fontSize: SIZE * 0.22 }}>{num}</span>
        <span className="text-[10px] font-bold text-navy-40 tracking-[0.16em] uppercase mt-0.5">
          Indeks Risiko
        </span>
      </div>
    </div>
  )
}

// ── Factor chip icon (tiny, role-based) ──────────────────────────────────────
function ChipIcon({ role }: { role: string }) {
  const base = 'w-[18px] h-[18px] flex-shrink-0'
  if (role === 'PROTECTIVE_FACTOR') return (
    <svg className={`${base} text-green-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
  )
  if (role === 'PRIMARY_DRIVER' || role === 'PREPAREDNESS_GAP') return (
    <svg className={`${base} text-orange-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
  )
  return (
    <svg className={`${base} text-navy-40`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
  )
}

// ── ResultHero ────────────────────────────────────────────────────────────────
interface ResultHeroProps {
  disasterName: string
  score: number
  category: RiskCategoryName
  region: Region
  narrative: string
  keyFindings: Finding[]
  riskCategoryDetail?: RiskCategoryDetail | null
  historyDate?: string
}

export default function ResultHero({
  disasterName, score, category, region, keyFindings, narrative: apiNarrative, riskCategoryDetail, historyDate
}: ResultHeroProps) {
  const [phase, setPhase] = useState(0)
  const displayCategory = normalizeRiskCategory(category)

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase(1), 50),   // pill
      setTimeout(() => setPhase(2), 180),   // ring
      setTimeout(() => setPhase(3), 420),   // badge
      setTimeout(() => setPhase(4), 560),   // narrative
      setTimeout(() => setPhase(5), 680),   // factors
      setTimeout(() => setPhase(6), 780),   // CTA
    ]
    return () => t.forEach(clearTimeout)
  }, [])

  const c = RING[displayCategory]
  const amb = AMBIENT_PALETTE[displayCategory]

  // Pick top 3 factors, priority order
  const factors = [
    ...keyFindings.filter(f => f.explanation_role === 'PRIMARY_DRIVER'),
    ...keyFindings.filter(f => f.explanation_role === 'PREPAREDNESS_GAP'),
    ...keyFindings.filter(f => f.explanation_role === 'SECONDARY_DRIVER'),
    ...keyFindings.filter(f => f.explanation_role === 'PROTECTIVE_FACTOR'),
  ].slice(0, 3)

  const bencana = disasterName.toLowerCase()
  const lokasi = formatRegionName(region)
  const datasetNarrative = riskCategoryDetail?.hero_description
  const narrative = datasetNarrative
    ? datasetNarrative.replace(/\{disaster\}/g, bencana)
    : `Hasil assessment menunjukkan bahwa tingkat risiko Anda terhadap ${bencana} saat ini berada pada kategori ${displayCategory}. Penilaian ini diperoleh dari kombinasi jawaban assessment dan karakteristik wilayah tempat tinggal Anda.`
  // Always use "Risiko {category}" format — never display internal names
  const rawBadge = riskCategoryDetail?.badge
  const categoryBadgeLabel = (rawBadge && rawBadge.startsWith('Risiko')) ? rawBadge : `Risiko ${displayCategory}`

  const vis = (min: number): React.CSSProperties => ({
    opacity: phase >= min ? 1 : 0,
    transform: phase >= min ? 'translateY(0)' : 'translateY(10px)',
    transition: 'opacity 420ms ease-out, transform 420ms ease-out',
  })

  return (
    <section className="relative w-full bg-[#F7F6F2] border-b border-border/30">
      {/* ── AMBIENT BACKGROUND ── */}
      <div className="absolute -top-[160px] inset-x-0 bottom-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Layer 1: Animated Mesh */}
        {/* Opacity dinaikkan agar mesh lebih terlihat namun tetap elegan */}
        <div className="absolute inset-0 opacity-[0.45] mix-blend-multiply">
          <AegisField variant="discovery" state="active" density={5} width="100%" height="100%" />
        </div>

        {/* Layer 2: Floating Glows (Kiri Atas, Kanan Bawah, Tengah) - Warna menyesuaikan Risiko */}
        <div 
          className={`absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full blur-[100px] ambient-motion ${amb.glowTL}`}
          style={{ animation: 'ambientFloat 35s ease-in-out infinite' }}
        />
        <div 
          className={`absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full blur-[100px] ambient-motion ${amb.glowBR}`}
          style={{ animation: 'ambientFloat 40s ease-in-out infinite reverse' }}
        />
        {/* Glow Tengah (Belakang Circular Indicator) - Dibungkus div agar transform center tidak tertimpa animasi */}
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[40%] h-[40%] flex items-center justify-center pointer-events-none">
          <div 
            className={`w-full h-full rounded-full blur-[90px] ambient-motion ${amb.glowC}`}
            style={{ animation: 'ambientPulse 15s ease-in-out infinite' }}
          />
        </div>

        {/* Layer 3: Floating Particles (Mengisi ruang kosong kiri & kanan) - Warna menyesuaikan Risiko */}
        {/* Area Kiri */}
        <div className={`absolute top-[20%] left-[10%] w-2 h-2 rounded-full ambient-motion ${amb.p1}`} style={{ animation: 'particleFloat 22s ease-in-out infinite, ambientPulse 12s ease-in-out infinite' }} />
        <div className={`absolute top-[60%] left-[15%] w-2.5 h-2.5 rounded-full ambient-motion ${amb.p2}`} style={{ animation: 'particleFloat 28s ease-in-out infinite reverse, ambientPulse 16s ease-in-out infinite' }} />
        <div className={`absolute top-[40%] left-[5%] w-1.5 h-1.5 rounded-full ambient-motion ${amb.p3}`} style={{ animation: 'particleFloat 30s ease-in-out infinite, ambientPulse 18s ease-in-out infinite' }} />
        
        {/* Area Kanan */}
        <div className={`absolute top-[30%] right-[10%] w-2 h-2 rounded-full ambient-motion ${amb.p1}`} style={{ animation: 'particleFloat 25s ease-in-out infinite reverse, ambientPulse 14s ease-in-out infinite' }} />
        <div className={`absolute top-[70%] right-[15%] w-2.5 h-2.5 rounded-full ambient-motion ${amb.p2}`} style={{ animation: 'particleFloat 32s ease-in-out infinite, ambientPulse 15s ease-in-out infinite' }} />
        <div className={`absolute top-[50%] right-[5%] w-1.5 h-1.5 rounded-full ambient-motion ${amb.p3}`} style={{ animation: 'particleFloat 26s ease-in-out infinite reverse, ambientPulse 17s ease-in-out infinite' }} />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 md:px-6 pt-14 pb-10 md:pt-16 md:pb-12 flex flex-col items-center text-center">

        {/* ⓪ History Badge (If applicable) */}
        {historyDate && (
          <div style={vis(1)} className="mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-navy/5 border border-navy/10 rounded-md text-[10px] font-semibold text-navy-60 uppercase tracking-widest backdrop-blur-sm">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Riwayat Penilaian • {new Date(historyDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        )}

        {/* ① Context pill */}
        <div style={vis(1)} className="mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/70 backdrop-blur-md border border-navy/8 rounded-full shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-primary animate-pulse" />
            <span className="text-[11px] font-bold text-navy-50 tracking-[0.14em] uppercase">
              Risiko {disasterName} · {lokasi}
            </span>
          </div>
        </div>

        {/* ② Ring */}
        <div style={vis(2)} className="mb-5">
          <RiskRing score={score} category={displayCategory} animate={phase >= 2} />
        </div>

        {/* ③ Category badge */}
        <div style={vis(3)} className="mb-5">
          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-bold ${c.bg} ${c.text}`}>
            <span className={`w-2 h-2 rounded-full ${c.dot}`} />
            {categoryBadgeLabel}
          </span>
        </div>

        {/* ④ Narrative — short, 1 sentence */}
        <p style={vis(4)} className="text-[15px] md:text-base text-navy-60 leading-relaxed font-medium mb-8 max-w-md">
          {narrative}
        </p>

        {/* ⑤ Top 3 factors — compact chips */}
        {factors.length > 0 && (
          <div style={vis(5)} className="w-full max-w-sm mb-8">
            <p className="text-[10px] font-bold text-navy-40 tracking-[0.18em] uppercase mb-3">
              Faktor utama
            </p>
            <div className="flex flex-col gap-1.5">
              {factors.map((f, i) => (
                <div key={i} className="flex items-start gap-2.5 bg-white/55 backdrop-blur-sm border border-navy/[0.05] rounded-xl px-3.5 py-2.5 text-left">
                  <div className="mt-0.5"><ChipIcon role={f.explanation_role} /></div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-navy leading-tight">{f.title}</span>
                    <span className="text-[12px] text-navy-60 leading-snug">{f.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ⑥ CTA */}
        <div style={vis(6)}>
          <button
            onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })}
            className="group inline-flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <span className="text-[11px] font-bold text-navy-40 uppercase tracking-[0.16em] group-hover:text-navy-60 transition-colors">
              Lihat Analisis Lengkap
            </span>
            <div
              className="w-7 h-7 rounded-full border border-navy/12 bg-white/50 flex items-center justify-center group-hover:border-navy/25 group-hover:bg-white transition-all"
              style={{ animation: 'heroFloat 2.4s ease-in-out infinite' }}
            >
              <svg className="w-3.5 h-3.5 text-navy-40 group-hover:text-navy-60 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(5px); }
        }
        @keyframes ambientFloat {
          0%, 100% { transform: translate(0, 0); }
          33%      { transform: translate(3%, -4%); }
          66%      { transform: translate(-3%, 3%); }
        }
        @keyframes particleFloat {
          0%, 100% { transform: translate(0, 0); }
          33%      { transform: translate(25px, -35px); }
          66%      { transform: translate(-25px, 25px); }
        }
        @keyframes ambientPulse {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%      { opacity: 1; transform: scale(1.1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ambient-motion {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  )
}
