import { useState } from 'react'
import type { Finding } from '../../types'

interface KeyConcernsProps {
  primaryDrivers: Finding[]
  preparednessGaps: Finding[]
  secondaryDrivers: Finding[]
}

type FindingWithType = Finding & { _type: 'primary' | 'gap' | 'secondary' }

// IMPACT_TEXT removed

function PriorityCard({ finding, rank, type }: { finding: FindingWithType; rank: number; type: 'primary' | 'gap' | 'secondary' }) {
  const accentMap = {
    primary: { badge: 'bg-red-50 text-red-700 border-red-100', border: 'border-l-red-500' },
    gap: { badge: 'bg-orange-50 text-orange-700 border-orange-100', border: 'border-l-orange-500' },
    secondary: { badge: 'bg-gray-100 text-gray-600 border-gray-200', border: 'border-l-gray-400' },
  }
  const accent = accentMap[type]

  return (
    <div className={`bg-white rounded-2xl border border-navy/5 border-l-4 ${accent.border} shadow-sm hover:shadow-md transition-all duration-300 p-6 md:p-8`}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center text-sm font-black flex-shrink-0">
            {rank}
          </div>
          <span className={`inline-flex px-3 py-1 text-xs font-bold tracking-wider uppercase rounded-full border ${accent.badge}`}>
            {type === 'primary' ? 'Prioritas Utama' : type === 'gap' ? 'Kesenjangan Kesiapan' : 'Perlu Perhatian'}
          </span>
        </div>
      </div>

      <h3 className="text-xl md:text-2xl font-bold text-navy leading-tight mb-2">
        {finding.title}
      </h3>

      <p className="text-base text-navy-70 leading-relaxed mb-4">
        {finding.description}
      </p>

      {finding.source_answer && (
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-navy/10 rounded-lg text-sm text-navy-60 font-semibold shadow-sm">
          <svg className="w-4 h-4 text-orange-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span>Jawaban Anda: "{finding.source_answer}"</span>
        </div>
      )}
    </div>
  )
}

export default function KeyConcerns({ primaryDrivers, preparednessGaps, secondaryDrivers }: KeyConcernsProps) {
  const [showMore, setShowMore] = useState(false)

  const all: FindingWithType[] = [
    ...primaryDrivers.map(f => ({ ...f, _type: 'primary' as const })),
    ...preparednessGaps.map(f => ({ ...f, _type: 'gap' as const })),
    ...secondaryDrivers.map(f => ({ ...f, _type: 'secondary' as const })),
  ]

  if (all.length === 0) return null

  const topFindings = all.slice(0, 3)
  const otherFindings = all.slice(3)

  return (
    <section className="py-20 md:py-28 bg-[#F9FBFB] border-b border-border/50">
      <div className="max-w-4xl mx-auto px-4 md:px-6">

        <div className="mb-16 text-center max-w-2xl mx-auto">
          <h2 className="text-sm font-bold text-navy-40 tracking-[0.2em] uppercase mb-3">
            Prioritas Perbaikan
          </h2>
          <p className="text-2xl md:text-3xl font-display font-bold text-navy leading-tight mb-3">
            Bagian yang paling memengaruhi tingkat risiko Anda.
          </p>
          <p className="text-base text-navy-60 font-medium">
            Aspek berikut diurutkan berdasarkan seberapa besar pengaruhnya terhadap hasil assessment Anda.
          </p>
        </div>

        {/* Top 3 priorities */}
        <div className="space-y-6 mb-8">
          {topFindings.map((f, i) => (
            <PriorityCard key={`top-${i}`} finding={f} rank={i + 1} type={f._type} />
          ))}
        </div>

        {/* More findings collapsible */}
        {otherFindings.length > 0 && (
          <div>
            <button
              onClick={() => setShowMore(v => !v)}
              className="w-full flex items-center justify-center gap-2 py-4 px-6 text-sm font-bold text-navy-60 hover:text-navy bg-white border border-navy/10 rounded-2xl hover:bg-[#F7F6F2] transition-all"
            >
              {showMore ? 'Sembunyikan' : `Lihat ${otherFindings.length} faktor lainnya`}
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${showMore ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <div className={`transition-all duration-500 overflow-hidden ${showMore ? 'max-h-[3000px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
              <div className="space-y-5">
                {otherFindings.map((f, i) => (
                  <div key={`other-${i}`} className="bg-white rounded-2xl border border-navy/5 p-6 hover:shadow-sm transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-2 h-2 rounded-full bg-navy-40 flex-shrink-0 mt-2.5" />
                      <div>
                        <h4 className="text-base font-bold text-navy mb-1">{f.title}</h4>
                        <p className="text-sm text-navy-60 leading-relaxed">{f.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  )
}
