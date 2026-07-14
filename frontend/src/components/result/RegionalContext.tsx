import type { RegionalInsight } from '../../types'

interface RegionalContextProps {
  context: RegionalInsight
}

export default function RegionalContext({ context }: RegionalContextProps) {
  const hasBaselineHazard = !!context.baseline_hazard &&
    context.baseline_hazard !== 'Unknown' &&
    context.baseline_hazard !== 'Tidak diketahui'

  const validNotes = context.historical_notes.filter(
    n => n && !n.includes('Unknown') && !n.includes('Tidak diketahui') && n.trim().length > 5
  )

  const hasData = hasBaselineHazard || validNotes.length > 0

  return (
    <section className="py-20 md:py-28 bg-white border-b border-border/30">
      <div className="max-w-4xl mx-auto px-4 md:px-6">

        <div className="mb-12">
          <h2 className="text-sm font-bold text-navy-40 tracking-[0.2em] uppercase mb-3">
            Pengaruh Wilayah
          </h2>
          <p className="text-2xl md:text-3xl font-display font-bold text-navy leading-tight mb-4">
            Bagaimana kondisi wilayah Anda memengaruhi hasil ini.
          </p>
        </div>

        {hasData ? (
          <div className="space-y-8">
            {/* Summary Narrative */}
            {context.summary && (
              <div className="text-lg md:text-xl text-navy-70 leading-relaxed font-medium border-l-4 border-orange-primary/30 pl-6 py-2">
                {context.summary}
              </div>
            )}

            <div className="grid md:grid-cols-12 gap-8 items-start">
              {/* IRBI Category Card */}
              {hasBaselineHazard && (
                <div className="md:col-span-5">
                  <div className="bg-[#F9FBFB] border border-navy/5 rounded-[2rem] p-8 text-center">
                    <div className="w-14 h-14 bg-orange-primary/10 rounded-full flex items-center justify-center mx-auto mb-5">
                      <svg className="w-7 h-7 text-orange-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-xs font-bold text-navy-40 uppercase tracking-widest mb-2">Tingkat Kerawanan Resmi</p>
                    <h3 className="text-3xl font-display font-black text-navy mb-3">{context.baseline_hazard}</h3>
                    <p className="text-sm text-navy-60 leading-relaxed">
                      Berdasarkan catatan pemerintah, wilayah tempat tinggal Anda secara historis memiliki tingkat kerawanan seperti ini.
                    </p>
                  </div>
                </div>
              )}

              {/* Characteristics List */}
              {validNotes.length > 0 && (
                <div className={hasBaselineHazard ? 'md:col-span-7' : 'md:col-span-12'}>
                  <h3 className="text-base font-bold text-navy mb-6">Hal yang perlu Anda perhatikan dari wilayah Anda:</h3>
                  <ul className="space-y-5">
                    {validNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-4">
                        <div className="w-7 h-7 rounded-full bg-[#F7F6F2] border border-navy/5 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="w-2 h-2 rounded-full bg-orange-primary/60 block" />
                        </div>
                        <p className="text-base text-navy-70 leading-relaxed">{note}</p>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 p-5 bg-blue-50/60 rounded-xl border border-blue-100 text-sm text-blue-800 font-medium leading-relaxed">
                    Kami menggabungkan data karakteristik wilayah ini dengan jawaban Anda untuk memberikan hasil penilaian yang lebih tepat sasaran.
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* No data — elegant fallback */
          <div className="text-center py-16 px-6 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-[#F7F6F2] rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-navy-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-navy mb-3">Data Regional Terbatas</h3>
            <p className="text-base text-navy-60 leading-relaxed font-medium">
              Saat ini belum tersedia data regional yang cukup spesifik untuk wilayah ini. Namun, analisis tetap dilakukan sepenuhnya berdasarkan jawaban assessment Anda sehingga rekomendasi yang diberikan tetap akurat dan relevan.
            </p>
          </div>
        )}

      </div>
    </section>
  )
}
