import type { Finding } from '../../types'

interface ProtectiveFactorsProps {
  factors: Finding[]
}

export default function ProtectiveFactors({ factors }: ProtectiveFactorsProps) {
  if (factors.length === 0) return null

  return (
    <section className="py-20 md:py-28 bg-white border-b border-border/30">
      <div className="max-w-5xl mx-auto px-4 md:px-6">

        <div className="mb-14 text-center max-w-2xl mx-auto">
          <h2 className="text-sm font-bold text-green-700 tracking-[0.2em] uppercase mb-3">
            Modal Kesiapan
          </h2>
          <p className="text-2xl md:text-3xl font-display font-bold text-navy leading-tight mb-3">
            Hal-hal yang sudah Anda lakukan dengan baik.
          </p>
          <p className="text-base text-navy-60 font-medium leading-relaxed">
            Kebiasaan dan kondisi baik yang sudah Anda miliki saat ini. Pertahankan, karena hal ini sangat membantu melindungi Anda saat bencana terjadi.
          </p>
        </div>

        <div className="space-y-6">
          {factors.map((finding, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-r from-green-50/60 to-white rounded-[2rem] p-7 md:p-10 border border-green-600/10 hover:border-green-600/25 transition-all shadow-sm hover:shadow-md"
            >
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <svg className="w-7 h-7 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>

                <div className="flex-1">
                  <h3 className="text-xl md:text-2xl font-bold text-navy leading-tight mb-3">
                    {finding.title}
                  </h3>
                  <p className="text-base text-navy-70 leading-relaxed font-medium mb-5">
                    {finding.description}
                  </p>

                  {finding.suggestion && (
                    <div className="bg-white/80 border border-green-600/8 p-5 rounded-xl">
                      <h4 className="text-xs font-bold text-green-800 uppercase tracking-wider mb-2">Rekomendasi</h4>
                      <p className="text-sm text-navy-60 leading-relaxed">
                        {finding.suggestion}
                      </p>
                    </div>
                  )}

                  {finding.source_answer && (
                    <div className="mt-4 inline-flex items-center gap-2 text-sm text-green-800 font-semibold bg-green-50 px-4 py-2 rounded-lg border border-green-100">
                      <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {finding.source_answer}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
