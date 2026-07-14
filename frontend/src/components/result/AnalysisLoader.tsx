import { useEffect, useState, useRef } from 'react'

interface AnalysisLoaderProps {
  onComplete: () => void
}

/**
 * Minimal post-result overlay. Holds for ~2s then fades out gracefully.
 * No text. No steps. Logo + progress bar only.
 */
export default function AnalysisLoader({ onComplete }: AnalysisLoaderProps) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<'in' | 'running' | 'finishing' | 'out'>('in')
  const animFrameRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)
  const DURATION = 2200 // total running duration ms

  useEffect(() => {
    // Fade-in phase
    const inTimer = setTimeout(() => setPhase('running'), 50)

    // Animate progress using exponential ease
    startTimeRef.current = performance.now()
    const tick = (now: number) => {
      const elapsed = now - (startTimeRef.current ?? now)
      const t = Math.min(elapsed / DURATION, 1)
      // Ease-out expo: fast start, decelerates
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      setProgress(eased * 100)
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(tick)
      }
    }
    animFrameRef.current = requestAnimationFrame(tick)

    // Finishing: hold 100% briefly then fade out
    const finishTimer = setTimeout(() => {
      setPhase('finishing')
      setTimeout(() => {
        setPhase('out')
        setTimeout(onComplete, 450)
      }, 200)
    }, DURATION + 100)

    return () => {
      clearTimeout(inTimer)
      clearTimeout(finishTimer)
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current)
    }
  }, [onComplete])

  const opacity = phase === 'in' ? 0 : phase === 'out' ? 0 : 1
  const scale = phase === 'in' ? 0.98 : 1

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F6F2] pointer-events-none"
      style={{
        opacity,
        transform: `scale(${scale})`,
        transition: phase === 'in'
          ? 'opacity 400ms ease-out, transform 400ms ease-out'
          : phase === 'out'
          ? 'opacity 450ms ease-in'
          : 'none',
      }}
    >
      {/* Soft orange radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        style={{
          width: 700,
          height: 700,
          background: 'radial-gradient(circle, rgba(233,107,44,0.07) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Center content: Logo + Bar */}
      <div className="relative z-10 flex flex-col items-center gap-12">

        {/* Aegis logo — animated pulse */}
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '1.375rem',
            background: '#0F1C3F',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 12px 48px rgba(0,0,0,0.12), inset 0 0 0 1px rgba(255,255,255,0.04)',
            animation: 'aegis-logo-pulse 2.5s ease-in-out infinite',
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          </svg>
        </div>

        {/* Progress bar — 240px, 4px tall, no text */}
        <div
          style={{
            width: 320,
            height: 4,
            borderRadius: 9999,
            background: 'rgba(15,28,63,0.10)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              borderRadius: 9999,
              background: 'linear-gradient(90deg, #E96B2C 0%, #F5935E 100%)',
              boxShadow: '0 0 10px rgba(233,107,44,0.35)',
              transition: 'width 60ms linear',
            }}
          />
        </div>

      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes aegis-logo-pulse {
          0%, 100% { transform: scale(1);     opacity: 0.90; }
          50%       { transform: scale(1.035); opacity: 1;    }
        }
      `}</style>
    </div>
  )
}
