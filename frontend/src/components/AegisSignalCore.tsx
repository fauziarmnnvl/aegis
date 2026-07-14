import { useEffect, useState } from 'react'

interface AegisSignalCoreProps {
  entered?: boolean
  className?: string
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

const orange = '#F43A09'
const navy = '#1A1A2E'

const AegisSignalCore = ({ entered = false, className = '' }: AegisSignalCoreProps) => {
  const reduced = useReducedMotion()
  const w = 400, h = 400
  const motion = !reduced && entered

  return (
    <div className={`relative w-full h-full ${className}`} aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="landscapeGlow" cx="55%" cy="48%" r="45%">
            <stop offset="0%" stopColor={orange} stopOpacity="0.18" />
            <stop offset="35%" stopColor={orange} stopOpacity="0.06" />
            <stop offset="100%" stopColor={orange} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fieldDepth" cx="40%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#5B8DE5" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#5B8DE5" stopOpacity="0" />
          </radialGradient>
          <filter id="sgBlur"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id="sgBlurMed"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>

        {/* Depth glow */}
        <rect x="0" y="0" width={w} height={h} fill="url(#fieldDepth)" opacity={entered ? 1 : 0} />
        <ellipse cx="220" cy="180" rx="160" ry="140" fill="url(#landscapeGlow)" className={`transition-opacity duration-1000 ${entered ? 'opacity-100' : 'opacity-0'}`} />

        {/* ─── Distant contour layers ──────────────────────── */}
        {/* Outermost — very faint, wide */}
        <path d="M 30 120 Q 70 60 180 55 Q 290 50 340 100 Q 380 150 370 240 Q 360 320 280 350 Q 200 370 120 340 Q 50 310 30 240 Q 20 170 30 120"
          fill="none" stroke={navy} strokeWidth="0.35" opacity="0.05" />
        {/* Middle contour — irregular */}
        <path d="M 60 160 Q 100 90 200 85 Q 300 80 330 140 Q 350 200 340 260 Q 320 310 250 330 Q 180 340 110 310 Q 60 270 60 160"
          fill="none" stroke={navy} strokeWidth="0.4" opacity="0.07" />
        {/* Inner contour — tighter */}
        <path d="M 100 200 Q 140 130 240 125 Q 310 130 310 190 Q 310 260 260 290 Q 200 310 140 280 Q 100 250 100 200"
          fill="none" stroke={navy} strokeWidth="0.45" opacity="0.1"
          className={motion ? 'animate-contour-drift' : ''} />

        {/* ─── Asymmetrical field contours ─────────────────── */}
        {/* Top-left field */}
        <path d="M 40 80 Q 80 50 140 60 Q 180 70 160 110 Q 130 120 80 110 Q 50 100 40 80"
          fill="none" stroke={navy} strokeWidth="0.3" opacity="0.06" />
        {/* Bottom-right field */}
        <path d="M 280 280 Q 320 250 360 270 Q 380 300 350 330 Q 300 350 270 320 Q 260 300 280 280"
          fill="none" stroke={navy} strokeWidth="0.3" opacity="0.06" />
        {/* Top-right trace */}
        <path d="M 300 60 Q 330 50 350 70 Q 360 100 330 110"
          fill="none" stroke={navy} strokeWidth="0.25" opacity="0.04" />

        {/* ─── Topographic lines (sparse, reading the field) ─ */}
        <path d="M 80 200 Q 120 170 180 180 Q 220 190 240 220 Q 250 250 220 270"
          fill="none" stroke={navy} strokeWidth="0.3" opacity="0.06" />
        <path d="M 150 100 Q 200 120 240 100 Q 280 80 300 110"
          fill="none" stroke={navy} strokeWidth="0.25" opacity="0.04" />

        {/* ─── Focal convergence area ──────────────────────── */}
        {/* Irregular convergence shape — not a perfect circle */}
        <path d="M 190 160 Q 210 140 240 145 Q 270 155 265 185 Q 260 220 230 230 Q 200 235 185 210 Q 170 185 190 160"
          fill="none" stroke={orange} strokeWidth="0.5" opacity="0.12" />
        <path d="M 200 170 Q 215 155 235 160 Q 255 168 250 190 Q 245 215 225 220 Q 205 222 195 205 Q 185 188 200 170"
          fill="none" stroke={orange} strokeWidth="0.6" opacity="0.2"
          className={motion ? 'animate-ring-breathe' : ''} />

        {/* Focal glow */}
        <ellipse cx="225" cy="195" rx="30" ry="25" fill={orange} opacity="0.06" filter="url(#sgBlurMed)"
          className={motion ? 'animate-ring-breathe' : ''} />
        {/* Core point */}
        <circle cx="225" cy="195" r="4" fill={orange} opacity="0.35" filter="url(#sgBlur)" />
        <circle cx="225" cy="195" r="2" fill={orange} opacity="0.6" />

        {/* ─── Active signal path (traveling toward focal) ── */}
        {!reduced && entered && (
          <path d="M 60 160 Q 120 140 180 170 T 225 195"
            fill="none" stroke={orange} strokeWidth="1.5"
            opacity="0.35"
            className="animate-signal-field" />
        )}

        {/* ─── Meaningful nodes ────────────────────────────── */}
        {/* Node cluster — top */}
        {[
          [140, 90], [170, 80], [200, 95], [240, 75],
        ].map(([nx, ny], i) => (
          <g key={`nt-${i}`} className={motion && i % 2 === 0 ? 'animate-node-pulse' : ''}>
            <circle cx={nx} cy={ny} r={1.5} fill={navy} opacity={0.1 + i * 0.02} />
          </g>
        ))}
        {/* Node cluster — bottom */}
        {[
          [160, 310], [200, 330], [250, 320], [220, 340],
        ].map(([nx, ny], i) => (
          <circle key={`nb-${i}`} cx={nx} cy={ny} r={1.2} fill={navy} opacity={0.06 + i * 0.02} />
        ))}
        {/* Node cluster — left */}
        {[
          [70, 160], [80, 190], [90, 220], [65, 250],
        ].map(([nx, ny], i) => (
          <g key={`nl-${i}`} className={motion && i === 1 ? 'animate-node-pulse-2' : ''}>
            <circle cx={nx} cy={ny} r={1.5} fill={navy} opacity={0.08 + i * 0.02} />
          </g>
        ))}
        {/* Node cluster — right */}
        {[
          [310, 150], [330, 180], [320, 210], [340, 240],
        ].map(([nx, ny], i) => (
          <circle key={`nr-${i}`} cx={nx} cy={ny} r={1} fill={navy} opacity={0.05 + i * 0.02} />
        ))}

        {/* Active nodes (responding to signal) */}
        <circle cx="140" cy="90" r="2" fill={orange} opacity="0.25" />
        <circle cx="200" cy="330" r="1.8" fill={orange} opacity="0.2" />

        {/* ─── Sparse measurement marks ────────────────────── */}
        {/* Top-left corner marks */}
        <line x1="35" y1="35" x2="35" y2="42" stroke={navy} strokeWidth="0.3" opacity="0.05" />
        <line x1="35" y1="35" x2="42" y2="35" stroke={navy} strokeWidth="0.3" opacity="0.05" />
        {/* Right edge marks */}
        <line x1="365" y1="80" x2="365" y2="86" stroke={navy} strokeWidth="0.25" opacity="0.04" />
        <line x1="365" y1="160" x2="365" y2="166" stroke={navy} strokeWidth="0.3" opacity="0.05" />
        <line x1="365" y1="280" x2="365" y2="286" stroke={navy} strokeWidth="0.25" opacity="0.04" />
        {/* Bottom edge marks */}
        <line x1="100" y1="365" x2="106" y2="365" stroke={navy} strokeWidth="0.25" opacity="0.04" />
        <line x1="250" y1="365" x2="256" y2="365" stroke={navy} strokeWidth="0.25" opacity="0.04" />

        {/* ─── Crosshair indicators (very sparse) ─────────── */}
        {[
          [70, 70], [300, 310],
        ].map(([cx, cy], i) => (
          <g key={`ch-${i}`} opacity="0.04">
            <line x1={cx - 3} y1={cy} x2={cx + 3} y2={cy} stroke={navy} strokeWidth="0.25" />
            <line x1={cx} y1={cy - 3} x2={cx} y2={cy + 3} stroke={navy} strokeWidth="0.25" />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default AegisSignalCore
