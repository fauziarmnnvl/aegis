import { useState, useMemo } from 'react'
import type { HistoryAnswerRecord } from '../../types'

interface ResultDetailsProps {
  answers: HistoryAnswerRecord[]
  disasterName: string
}

const HUMAN_CATEGORY: Record<string, string> = {
  HAZARD: 'Kondisi Bahaya Alam',
  VULNERABILITY: 'Tingkat Kerentanan',
  CAPACITY: 'Kapasitas Kesiapsiagaan',
}

const CATEGORY_DESC: Record<string, string> = {
  HAZARD: 'Faktor alam atau lingkungan yang berpotensi memicu kejadian bencana di wilayah Anda.',
  VULNERABILITY: 'Kondisi fisik, sosial, atau ekonomi yang membuat lingkungan Anda rentan terhadap dampak bencana.',
  CAPACITY: 'Sumber daya, pengetahuan, dan persiapan yang Anda miliki untuk merespons keadaan darurat.',
}

export default function ResultDetails({ answers, disasterName }: ResultDetailsProps) {
  const [openCategory, setOpenCategory] = useState<string | null>('HAZARD')

  const categorizedAnswers = useMemo(() => {
    const grouped: Record<string, HistoryAnswerRecord[]> = {
      HAZARD: [],
      VULNERABILITY: [],
      CAPACITY: [],
    }
    answers.forEach(a => {
      const normalized = a.hvcCategory === 'BAHAYA'
        ? 'HAZARD'
        : a.hvcCategory === 'KERENTANAN'
          ? 'VULNERABILITY'
          : a.hvcCategory === 'KAPASITAS'
            ? 'CAPACITY'
            : a.hvcCategory
      if (grouped[normalized]) {
        grouped[normalized].push(a)
      }
    })
    return grouped
  }, [answers])

  return (
    <section className="py-20 md:py-32 bg-[#F9FBFB]">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        
        <div className="mb-16 text-center max-w-2xl mx-auto">
          <h2 className="text-sm font-bold text-navy-40 tracking-[0.2em] uppercase mb-4">
            Rangkuman Analisis
          </h2>
          <p className="text-2xl md:text-3xl font-display font-bold text-navy leading-tight mb-4">
            Lihat kembali jawaban yang Anda berikan.
          </p>
          <p className="text-base text-navy-60 leading-relaxed font-medium">
            Bagian ini menampilkan seluruh jawaban dari assessment Anda sebelumnya sebagai referensi.
          </p>
        </div>

        <div className="space-y-6">
          {Object.entries(categorizedAnswers).map(([category, items]) => {
            if (items.length === 0) return null
            const isOpen = openCategory === category
            
            return (
              <div key={category} className="bg-white border border-border/80 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-md">
                <button
                  onClick={() => setOpenCategory(isOpen ? null : category)}
                  className="w-full text-left p-8 bg-white hover:bg-[#F7F6F2]/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-navy mb-2">{HUMAN_CATEGORY[category] || category}</h3>
                      <p className="text-sm text-navy-60 max-w-2xl">{CATEGORY_DESC[category]}</p>
                    </div>
                    <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                      <div className="hidden sm:flex px-4 py-1.5 bg-[#F9FBFB] border border-navy/10 rounded-full text-xs font-bold text-navy-60 uppercase tracking-wider">
                        {items.length} Indikator
                      </div>
                      <svg 
                        className={`w-6 h-6 text-navy-40 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
                        fill="none" viewBox="0 0 24 24" stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </button>
                
                <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[3000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="p-8 pt-0 border-t border-border/40 bg-[#F9FBFB]/30">
                    <div className="grid gap-6 mt-8">
                      {items.map((item, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl border border-navy/5 shadow-sm">
                          <p className="text-base font-semibold text-navy leading-relaxed mb-4">{item.questionText}</p>
                          <div className="inline-flex items-center gap-2 bg-[#F7F6F2] px-4 py-2.5 rounded-xl border border-navy/5 text-sm font-bold text-navy">
                            <span className="w-1.5 h-1.5 rounded-full bg-navy-40"></span>
                            {item.selectedText}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
