import { useEffect, useState } from 'react'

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

export default function FooterBackground() {
  const reduced = useReducedMotion()

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg className="w-full h-full" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M 0 350 Q 200 300 400 340 T 800 320 T 1200 350 T 1440 340 L 1440 700 L 0 700 Z"
          fill="rgba(244,58,9,0.03)" />
        <path d="M 0 380 Q 250 340 500 370 T 1000 350 T 1440 380 L 1440 700 L 0 700 Z"
          fill="rgba(91,78,200,0.02)" />
        <path d="M 0 340 Q 200 310 400 330 T 800 310 T 1200 340 T 1440 330"
          fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="0.5"
          className={reduced ? '' : 'animate-horizon-drift'} />
        <path d="M 0 360 Q 250 330 500 350 T 1000 330 T 1440 360"
          fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.4"
          className={reduced ? '' : 'animate-horizon-drift-2'} />
        <path d="M 0 390 Q 200 370 400 385 T 800 370 T 1200 390 T 1440 385"
          fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="0.3" />
        <path d="M -100 350 Q 300 310 600 340 T 1100 320 T 1600 350"
          fill="none" stroke="#F43A09" strokeWidth="0.6" opacity="0.15" />
        {!reduced && (
          <path d="M -100 350 Q 300 310 600 340 T 1100 320 T 1600 350"
            fill="none" stroke="#F43A09" strokeWidth="1.2"
            strokeDasharray="3 200" opacity="0.3"
            className="animate-horizon-signal" />
        )}
      </svg>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] opacity-[0.04]"
        style={{ background: 'radial-gradient(ellipse, #F43A09, transparent)' }} />
    </div>
  )
}
