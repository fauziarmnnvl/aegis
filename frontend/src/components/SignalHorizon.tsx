import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PublicFooter from './PublicFooter'
import FooterBackground from './FooterBackground'

interface SignalHorizonProps {
  ctaInView: boolean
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

const SignalHorizon = ({ ctaInView }: SignalHorizonProps) => {
  const reduced = useReducedMotion()

  return (
    <section className="bg-navy text-white relative overflow-hidden" data-signal-horizon="true">
      {/* ONE shared atmospheric background — spans entire section */}
      <FooterBackground />

      <div className="relative z-10">
        {/* CTA */}
        <div className="pt-24 md:pt-28 pb-10 md:pb-14 max-w-[700px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className={`text-xs font-semibold text-orange-primary tracking-[0.25em] uppercase mb-6 transition-all duration-700 ${
            ctaInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            Mulai perjalanan
          </p>
          <h2 className={`text-[clamp(28px,4.5vw,52px)] font-display font-extrabold leading-[1.05] tracking-tight text-white transition-all duration-700 delay-100 ${
            ctaInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            Siap memahami risiko di wilayahmu?
          </h2>
          <p className={`mt-4 text-sm text-white/50 max-w-sm mx-auto leading-relaxed transition-all duration-700 delay-200 ${
            ctaInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            Jawab beberapa pertanyaan tentang kondisi yang kamu ketahui dan lihat gambaran yang lebih utuh.
          </p>
          <Link
            to="/cek-risiko"
            className={`inline-flex mt-8 px-8 py-3.5 bg-orange-primary text-white font-semibold rounded-md hover:opacity-90 transition-opacity text-base transition-all duration-700 delay-300 ${
              ctaInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Mulai Cek Risiko
          </Link>
        </div>

        {/* Integrated footer — transparent, no independent background */}
        <PublicFooter integrated />
      </div>
    </section>
  )
}

export default SignalHorizon
