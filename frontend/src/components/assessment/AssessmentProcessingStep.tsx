import { useState, useEffect, useRef } from 'react'

type ProcessingStatus = 'loading' | 'slow' | 'error'

interface Props {
  status: ProcessingStatus
  errorMessage?: string | null
  onRetry: () => void
  onBack: () => void
}

/**
 * Premium minimal loading screen for Aegis assessment processing.
 * Design philosophy: Apple × Linear × Arc — show the machine working, not the machine's thoughts.
 */
const AssessmentProcessingStep = ({ status, errorMessage, onRetry, onBack }: Props) => {
  const [progress, setProgress] = useState(0)
  const [mounted, setMounted] = useState(false)
  const animFrameRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)

  // Fake natural-easing progress that slows down near 88% waiting for real data
  useEffect(() => {
    setMounted(true)
    startTimeRef.current = performance.now()

    const tick = (now: number) => {
      const elapsed = now - (startTimeRef.current ?? now)
      // Ease-out curve: progress climbs fast then decelerates near 88%
      const raw = 1 - Math.exp(-elapsed / 3500)
      const capped = Math.min(raw * 88, 88) // Never hit 100 until real done
      setProgress(capped)
      animFrameRef.current = requestAnimationFrame(tick)
    }

    animFrameRef.current = requestAnimationFrame(tick)
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current)
    }
  }, [])

  // On error, snap progress to 0 visually to imply reset
  useEffect(() => {
    if (status === 'error') {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current)
      setProgress(0)
    }
  }, [status])

  // ── Error State ────────────────────────────────────────────────────────────
  if (status === 'error') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F6F2]">
        {/* Subtle red glow on error */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-red-400/8 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center gap-8">
          {/* Logo — dimmed on error */}
          <div className="w-16 h-16 rounded-[1.25rem] bg-navy/60 flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.10)]">
            <svg className="w-8 h-8 text-white/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
            </svg>
          </div>

          <div className="text-center max-w-xs">
            <p className="text-sm font-semibold text-navy/70 mb-1">Analisis Gagal</p>
            <p className="text-xs text-navy-40 leading-relaxed">{errorMessage || 'Terjadi kesalahan saat memproses data Anda.'}</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onRetry}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-orange-primary rounded-xl hover:bg-orange-600 transition-colors shadow-sm"
            >
              Coba Lagi
            </button>
            <button
              onClick={onBack}
              className="px-6 py-2.5 text-sm font-semibold text-navy-60 bg-white border border-border rounded-xl hover:bg-[#F7F6F2] transition-colors"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Loading / Slow State — Minimal Premium ─────────────────────────────────
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F6F2] transition-opacity duration-500 ease-out ${mounted ? 'opacity-100' : 'opacity-0'}`}
      style={{ transform: mounted ? 'scale(1)' : 'scale(0.98)', transition: 'opacity 500ms ease-out, transform 500ms ease-out' }}
    >
      {/* Ambient orange glow — very soft */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-orange-primary/8 rounded-full blur-[140px] pointer-events-none" />
      {/* Secondary cool glow */}
      <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] bg-blue-400/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Center Content */}
      <div className="relative z-10 flex flex-col items-center gap-12">

        {/* Logo with pulse animation */}
        <div
          className="w-[72px] h-[72px] rounded-[1.375rem] bg-navy flex items-center justify-center"
          style={{
            boxShadow: '0 12px 48px rgba(0,0,0,0.12), 0 0 0 1px rgba(255,255,255,0.05) inset',
            animation: 'aegis-pulse 2.5s ease-in-out infinite',
          }}
        >
          <svg className="w-9 h-9 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          </svg>
        </div>

        {/* Progress bar — 240px wide, no text */}
        <div className="flex flex-col items-center gap-0">
          <div className="w-[320px] h-[4px] bg-navy/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #E96B2C, #F09050)',
                transition: 'width 80ms linear',
                boxShadow: '0 0 8px rgba(233,107,44,0.4)',
              }}
            />
          </div>
        </div>

      </div>

      {/* Inline keyframes for logo pulse */}
      <style>{`
        @keyframes aegis-pulse {
          0%, 100% { transform: scale(1); opacity: 0.92; }
          50% { transform: scale(1.035); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

export default AssessmentProcessingStep
