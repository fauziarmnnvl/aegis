import { useState } from 'react'
import type { Mitigation } from '../../types'

interface PriorityActionsProps {
  actions: Mitigation[]
  disasterName: string
}

function ActionCard({ action, idx }: { action: Mitigation; idx: number }) {
  const isFirst = idx === 0
  
  return (
    <div 
      className={`rounded-[1.5rem] p-6 md:p-8 transition-all duration-500 group relative overflow-hidden
        ${isFirst 
          ? 'bg-gradient-to-br from-navy to-[#132035] border border-orange-500/30 shadow-[0_0_30px_rgba(249,115,22,0.1)]' 
          : 'bg-[#132035] border border-white/5 hover:border-white/10'
        }`}
    >
      {/* Subtle highlight for first priority */}
      {isFirst && (
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      )}
      
      <div className="flex flex-col md:flex-row gap-6 relative z-10">
        
        {/* Number Indicator */}
        <div className="flex-shrink-0">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors duration-500
            ${isFirst 
              ? 'bg-orange-primary text-white border-2 border-orange-400/50 shadow-lg shadow-orange-500/20' 
              : 'bg-white/5 border border-white/10 text-white/50 group-hover:bg-white/10 group-hover:text-white/80'
            }`}
          >
            <span className="font-display font-black text-xl">{idx + 1}</span>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            {isFirst && (
              <span className="inline-flex px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                Prioritas Utama
              </span>
            )}
          </div>
          
          <h3 className={`${isFirst ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'} font-bold leading-tight mb-5`}>
            {action.title}
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Mengapa Penting?</h4>
              <p className="text-[15px] text-white/70 leading-[1.6] font-medium">{action.why_important}</p>
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-white/40 uppercase tracking-wider mb-2">Manfaat</h4>
              <p className="text-[15px] text-white/70 leading-[1.6] font-medium">{action.benefits}</p>
            </div>
          </div>

          <div className={`p-5 md:p-6 rounded-xl border-l-4 
            ${isFirst 
              ? 'bg-orange-500/10 border-l-orange-500 border-y border-r border-orange-500/20' 
              : 'bg-black/20 border-l-white/20 border border-transparent'
            }`}
          >
            <h4 className={`text-[11px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2
              ${isFirst ? 'text-orange-400' : 'text-white/50'}
            `}>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
              </svg>
              Langkah Pertama
            </h4>
            <p className={`${isFirst ? 'text-lg md:text-xl' : 'text-base md:text-lg'} font-bold text-white/90 leading-snug`}>
              {action.first_step}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PriorityActions({ actions, disasterName }: PriorityActionsProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (actions.length === 0) return null

  const topActions = actions.slice(0, 3)
  const remainingActions = actions.slice(3)

  return (
    <section className="py-20 md:py-32 bg-navy text-white overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-primary/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6">
        
        <div className="mb-20 text-center max-w-2xl mx-auto">
          <h2 className="text-sm font-bold text-orange-400 tracking-[0.2em] uppercase mb-4">
            Rekomendasi Utama
          </h2>
          <p className="text-2xl md:text-4xl font-display font-bold leading-tight">
            Langkah yang bisa Anda mulai dari sekarang untuk menekan risiko {disasterName.toLowerCase()}.
          </p>
        </div>

        <div className="space-y-8">
          {topActions.map((action, idx) => (
            <ActionCard key={idx} action={action} idx={idx} />
          ))}
        </div>

        {remainingActions.length > 0 && (
          <div className="mt-16">
            <div className="text-center mb-8">
              <h4 className="text-[11px] font-bold text-white/40 tracking-[0.15em] uppercase mb-4">Rekomendasi Tambahan</h4>
              
              {!isExpanded && (
                <p className="text-[14px] text-white/60 mb-8 font-medium max-w-sm mx-auto leading-relaxed">
                  Masih ada {remainingActions.length} rekomendasi tambahan untuk meningkatkan kesiapsiagaan Anda.
                </p>
              )}
              
              <div className="flex justify-center mb-4">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  aria-expanded={isExpanded}
                  aria-controls="additional-recommendations"
                  className="group flex items-center gap-3 px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/20 active:scale-95 text-[13px] md:text-sm font-bold tracking-wide"
                >
                  <span>{isExpanded ? 'Sembunyikan Rekomendasi Tambahan' : `Lihat ${remainingActions.length} Rekomendasi Lainnya`}</span>
                  <svg 
                    className={`w-4 h-4 text-white/50 group-hover:text-white transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} 
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>

            <div 
              id="additional-recommendations"
              className={`transition-all duration-300 ease-in-out transform origin-top overflow-hidden ${isExpanded ? 'max-h-[5000px] opacity-100 translate-y-0' : 'max-h-0 opacity-0 -translate-y-4'}`}
            >
              <div className="space-y-8 pb-4">
                {remainingActions.map((action, i) => (
                  <ActionCard key={i + 3} action={action} idx={i + 3} />
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  )
}
