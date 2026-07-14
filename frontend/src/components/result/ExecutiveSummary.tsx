import type { Finding, RegionalInsight } from '../../types'

interface ExecutiveSummaryProps {
  riskCategory: string
  disasterName: string
  protectiveFactors: Finding[]
  keyFindings: Finding[]
  regionalContext: RegionalInsight
}

export default function ExecutiveSummary({
  riskCategory,
  disasterName,
  protectiveFactors,
  keyFindings,
  regionalContext,
}: ExecutiveSummaryProps) {
  // Derive top protective factor
  const topProtective = protectiveFactors[0]
  // Derive top risk driver  
  const topRisk = keyFindings.find(f => f.explanation_role === 'PRIMARY_DRIVER') ||
                  keyFindings.find(f => f.explanation_role === 'PREPAREDNESS_GAP') ||
                  keyFindings[0]

  const hasRegionalData = !!regionalContext.baseline_hazard && 
    regionalContext.baseline_hazard !== 'Unknown' &&
    regionalContext.baseline_hazard !== 'Tidak diketahui'

  const riskColorMap: Record<string, string> = {
    Rendah: 'bg-green-50 text-green-700 border-green-200',
    Sedang: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    Tinggi: 'bg-orange-50 text-orange-700 border-orange-200',
    'Sangat Tinggi': 'bg-red-50 text-red-700 border-red-200',
  }

  const riskIconMap: Record<string, React.ReactNode> = {
    Rendah: (
      <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
    Sedang: (
      <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
    Tinggi: (
      <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
    'Sangat Tinggi': (
      <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
  }

  const insights = [
    {
      icon: riskIconMap[riskCategory] ?? riskIconMap['Sedang'],
      colorClass: riskColorMap[riskCategory] ?? 'bg-gray-50 text-gray-700 border-gray-200',
      label: 'Risiko Saat Ini',
      text: `Berdasarkan jawaban Anda, tingkat risiko ${disasterName.toLowerCase()} saat ini berada pada kategori ${riskCategory}.`,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      colorClass: 'bg-green-50 text-green-700 border-green-200',
      label: 'Modal Terkuat Anda',
      text: topProtective
        ? `Kabar baiknya, Anda sudah memiliki persiapan yang sangat kuat dari segi ${topProtective.title.toLowerCase()}.`
        : `Anda sudah memiliki beberapa fondasi kesiapan yang baik untuk menghadapi situasi darurat.`,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      ),
      colorClass: 'bg-orange-50 text-orange-700 border-orange-200',
      label: 'Prioritas Utama',
      text: topRisk
        ? `Langkah paling efektif yang bisa Anda ambil saat ini adalah memperbaiki ${topRisk.title.toLowerCase()}.`
        : `Ada beberapa penyesuaian kecil yang bisa langsung Anda terapkan untuk meningkatkan keselamatan.`,
    },
    {
      icon: (
        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      colorClass: 'bg-blue-50 text-blue-700 border-blue-200',
      label: 'Pengaruh Wilayah',
      text: hasRegionalData
        ? `Kami juga memperhitungkan karakteristik lingkungan tempat tinggal Anda untuk memberikan hasil yang lebih spesifik.`
        : `Meski data wilayah terbatas, penilaian ini tetap dihitung secara akurat murni dari kondisi Anda pribadi.`,
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-white border-b border-border/30">
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-sm font-bold text-navy-40 tracking-[0.2em] uppercase mb-3">
            Ringkasan Analisis
          </h2>
          <p className="text-xl md:text-2xl font-display font-bold text-navy mb-2">
            Gambaran singkat hasil assessment Anda.
          </p>
          <p className="text-base text-navy-60 font-medium">
            Dari jawaban yang Anda berikan, berikut hal-hal yang paling penting untuk diketahui.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {insights.map((item, i) => (
            <div
              key={i}
              className={`flex items-start gap-4 p-6 rounded-2xl border ${item.colorClass} transition-all hover:shadow-sm`}
            >
              <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center flex-shrink-0 shadow-sm">
                {item.icon}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-60 mb-1.5">{item.label}</p>
                <p className="text-base font-semibold leading-snug">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
