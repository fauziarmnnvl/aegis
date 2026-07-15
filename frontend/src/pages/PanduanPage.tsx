import { useState, useCallback } from 'react'

interface FaqItem {
  q: string
  a: string
  poin_penting: string[]
}

const CATEGORIES = [
  { key: 'memulai', label: 'Memulai' },
  { key: 'penilaian', label: 'Penilaian' },
  { key: 'hasil', label: 'Memahami Hasil' },
  { key: 'tentang', label: 'Tentang Aegis' },
] as const

const FAQS: Record<string, FaqItem[]> = {
  memulai: [
    {
      q: 'Apa itu Aegis?',
      a: 'Aegis membantu memberikan gambaran risiko berdasarkan kondisi wilayah dan informasi yang kamu berikan.',
      poin_penting: [
        'Penilaian dilakukan berdasarkan kondisi wilayah.',
        'Hasil berupa tingkat risiko beserta penjelasan.',
        'Rekomendasi disusun sesuai faktor yang dipilih pengguna.'
      ]
    },
    {
      q: 'Risiko apa saja yang dapat dinilai?',
      a: 'Aegis menyediakan penilaian untuk beberapa jenis bencana, seperti gempa bumi, banjir, dan tanah longsor. Setiap penilaian dilakukan secara terpisah agar hasil analisis lebih spesifik sesuai karakteristik masing-masing bencana.',
      poin_penting: [
        'Mencakup beberapa jenis bencana yang tersedia di Aegis.',
        'Setiap penilaian berfokus pada satu jenis bencana.',
        'Anda dapat melakukan penilaian kembali untuk jenis bencana lainnya kapan saja.'
      ]
    },
    {
      q: 'Bagaimana cara memulai penilaian?',
      a: 'Pilih wilayah yang ingin dianalisis, kemudian pilih jenis bencana yang akan dinilai. Setelah itu, jawab beberapa pertanyaan sesuai kondisi yang Anda ketahui.',
      poin_penting: [
        'Akses melalui menu "Cek Risiko".',
        'Sistem memandu proses penilaian secara bertahap.',
        'Tidak memerlukan akun atau pendaftaran.',
        'Hasil otomatis tersimpan secara lokal di browser.'
      ]
    },
  ],
  penilaian: [
    {
      q: 'Bagaimana cara menjawab pertanyaan?',
      a: 'Jawablah setiap pertanyaan berdasarkan kondisi yang benar-benar Anda ketahui atau alami di lingkungan sekitar agar hasil analisis lebih representatif.',
      poin_penting: [
        'Tidak ada jawaban yang mutlak benar atau salah.',
        'Kejujuran jawaban meningkatkan akurasi hasil.',
        'Jawaban sebaiknya menggambarkan kondisi sebenarnya.'
      ]
    },
    {
      q: 'Mengapa Aegis menanyakan beberapa jenis kondisi?',
      a: 'Karena gambaran risiko dapat dipengaruhi oleh berbagai kondisi yang saling berkaitan, seperti letak geografis hingga ketersediaan alat evakuasi.',
      poin_penting: [
        'Menilai faktor bahaya (hazard) dari alam.',
        'Menilai kerentanan (vulnerability) lingkungan dan sosial.',
        'Mengukur kapasitas (capacity) kesiapan individu.'
      ]
    },
    {
      q: 'Bisakah saya menilai lebih dari satu risiko?',
      a: 'Ya. Setelah menyelesaikan satu penilaian, Anda dapat melakukan penilaian kembali untuk jenis bencana lainnya. Setiap hasil disimpan sebagai riwayat secara terpisah.',
      poin_penting: [
        'Setiap penilaian dilakukan untuk satu jenis bencana.',
        'Hasil disimpan sebagai riwayat terpisah.',
        'Riwayat tersimpan secara lokal pada browser yang digunakan.'
      ]
    },
  ],
  hasil: [
    {
      q: 'Apa arti skor risiko?',
      a: 'Skor menunjukkan tingkat risiko berdasarkan kondisi yang Anda masukkan. Skor bukan prediksi kapan bencana akan terjadi, melainkan gambaran tingkat risiko pada saat penilaian dilakukan.',
      poin_penting: [
        'Skala 0–100 merepresentasikan tingkat risiko.',
        'Dibagi menjadi kategori Rendah, Sedang, Tinggi, dan Sangat Tinggi.',
        'Skor digunakan sebagai dasar analisis dan rekomendasi mitigasi.'
      ]
    },
    {
      q: 'Mengapa hasil saya bisa berbeda dengan orang lain di wilayah yang sama?',
      a: 'Karena kondisi lingkungan fisik, pengalaman, akses, dan tingkat kesiapan setiap individu atau rumah tangga dapat berbeda.',
      poin_penting: [
        'Tingkat kesiapan (kapasitas) memengaruhi skor secara signifikan.',
        'Faktor spesifik rumah (misalnya struktur bangunan) menjadi pembeda.',
        'Penilaian Aegis bersifat sangat personal.'
      ]
    },
    {
      q: 'Apakah hasil penilaian bisa berubah?',
      a: 'Ya. Perubahan kondisi lingkungan, pembangunan infrastruktur, maupun peningkatan kesiapsiagaan dapat menghasilkan tingkat risiko yang berbeda ketika dilakukan penilaian ulang.',
      poin_penting: [
        'Disarankan melakukan penilaian ulang secara berkala.',
        'Peningkatan kesiapsiagaan dapat menurunkan tingkat risiko.',
        'Hasil bergantung pada kondisi dan jawaban saat penilaian dilakukan.'
      ]
    },
    {
      q: 'Seberapa akurat hasil Aegis?',
      a: 'Hasil penilaian merupakan estimasi berdasarkan jawaban yang Anda berikan dan basis pengetahuan yang digunakan sistem. Semakin sesuai jawaban dengan kondisi sebenarnya, semakin representatif hasil yang diperoleh.',
      poin_penting: [
        'Akurasi bergantung pada kualitas jawaban pengguna.',
        'Hasil digunakan sebagai alat bantu analisis awal.',
        'Tidak menggantikan survei lapangan maupun penilaian dari instansi resmi.'
      ]
    },
    {
      q: 'Di mana saya dapat melihat hasil sebelumnya?',
      a: 'Hasil sebelumnya tersedia melalui halaman Riwayat yang tersimpan aman secara lokal di perangkat Anda.',
      poin_penting: [
        'Riwayat dapat diakses kapan saja lewat menu "Riwayat".',
        'Data tidak dikirim ke peladen (server) publik.',
        'Dapat dihapus sepenuhnya dari peramban (browser) kapanpun.'
      ]
    },
  ],
  tentang: [
    {
      q: 'Apakah Aegis memberikan peringatan bencana?',
      a: 'Tidak. Aegis merupakan platform analisis dan edukasi risiko, bukan sistem peringatan dini bencana (Early Warning System).',
      poin_penting: [
        'Berfungsi sebagai media analisis dan edukasi.',
        'Tidak terhubung dengan sensor atau data peringatan real-time.',
        'Informasi resmi tetap mengacu pada BMKG, BNPB, BPBD, atau instansi terkait.'
      ]
    },
    {
      q: 'Bagaimana Aegis mengolah penilaian?',
      a: 'Aegis menggunakan sistem pakar berbasis pengetahuan (Knowledge-Based System). Kondisi yang dipilih pengguna dievaluasi menggunakan metode Forward Chaining, kemudian tingkat risiko dihitung menggunakan metode Fuzzy Tsukamoto untuk menghasilkan analisis dan rekomendasi yang lebih proporsional.',
      poin_penting: [
        'Menggunakan basis pengetahuan (Knowledge-Based System).',
        'Menerapkan metode Forward Chaining untuk proses inferensi.',
        'Menggunakan metode Fuzzy Tsukamoto untuk menghitung tingkat risiko.'
      ]
    },
    {
      q: 'Apakah Aegis menggantikan informasi resmi?',
      a: 'Tidak. Untuk kondisi darurat, evakuasi, dan peringatan terkini, pengguna tetap perlu mengikuti instruksi dan informasi resmi yang berlaku.',
      poin_penting: [
        'Gunakan informasi resmi pemerintah (BPBD/BMKG/BNPB).',
        'Aegis melengkapi, bukan menggantikan arahan otoritas.',
        'Jadikan Aegis sebagai panduan pra-bencana (persiapan).'
      ]
    },
  ],
}

interface AccordionItemProps {
  item: FaqItem
  isOpen: boolean
  onToggle: () => void
  idx: number
}

const AccordionItem = ({ item, isOpen, onToggle, idx }: AccordionItemProps) => {
  const id = `faq-${idx}`
  
  return (
    <div className={`relative border-b border-border last:border-b-0 transition-colors duration-250 ease-out overflow-hidden ${
      isOpen
        ? 'bg-[#FCFBF8] border-l-[3px] border-l-orange-primary shadow-[0_2px_8px_rgba(0,0,0,0.02)]'
        : 'border-l-[3px] border-l-transparent hover:bg-bg-subtle/50'
    }`}>
      
      {/* Aegis Micro-Identity (Active Only) */}
      <div className={`absolute right-0 top-0 bottom-0 w-1/2 pointer-events-none transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
        <svg className="w-full h-full text-orange-primary opacity-[0.035]" viewBox="0 0 200 100" preserveAspectRatio="none">
          <path d="M 0 50 Q 50 20 100 50 T 200 40" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M 0 70 Q 50 90 100 60 T 200 80" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M 0 30 Q 50 10 100 40 T 200 30" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <button
        id={`${id}-trigger`}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        className="relative z-10 w-full grid grid-cols-[36px_1fr_28px] md:grid-cols-[44px_1fr_32px] gap-2 md:gap-3 px-2 py-4 md:py-5 text-left group items-start focus:outline-none"
      >
        <span className={`text-[10px] tracking-[0.15em] mt-0.5 justify-self-center transition-colors duration-250 ${isOpen ? 'text-orange-primary font-bold' : 'text-navy-40 font-medium'}`}>
          {String(idx + 1).padStart(2, '0')}
        </span>
        <span className={`text-[15px] leading-snug transition-colors duration-250 ${
          isOpen ? 'text-navy font-bold' : 'text-navy-70 font-semibold group-hover:text-navy'
        }`}>
          {item.q}
        </span>
        <span className={`w-4 h-4 mt-1 justify-self-end flex-shrink-0 transition-transform duration-250 ${isOpen ? 'rotate-180 text-orange-primary' : 'text-navy-40 group-hover:text-navy-60'}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>
      
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        className={`grid transition-all duration-250 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="relative z-10 pb-5 md:pb-6 grid grid-cols-[36px_1fr_28px] md:grid-cols-[44px_1fr_32px] gap-2 md:gap-3 px-2">
            <span />
            <div>
              <p className="text-[14px] text-navy-70 leading-relaxed max-w-2xl mb-5">
                {item.a}
              </p>
              
              {item.poin_penting && item.poin_penting.length > 0 && (
                <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 md:p-5 border border-border shadow-sm max-w-2xl">
                  <h4 className="text-[10px] font-bold text-navy-40 tracking-[0.15em] uppercase mb-3 flex items-center gap-3">
                    Poin Penting
                    <div className="h-px bg-border flex-1" />
                  </h4>
                  <ul className="space-y-2.5">
                    {item.poin_penting.map((poin, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-orange-primary mt-[0.35rem]" />
                        <span className="text-[13px] font-medium text-navy-60 leading-snug">{poin}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <span />
          </div>
        </div>
      </div>
    </div>
  )
}

const PanduanPage = () => {
  const [activeCategory, setActiveCategory] = useState('memulai')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const currentFaqs = FAQS[activeCategory] || []

  const handleToggle = useCallback((idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx))
  }, [])

  return (
    <div className="min-h-screen relative">
      {/* Depth 1: Ambient warm field */}
      <div className="absolute top-0 left-0 right-0 h-[60vh] pointer-events-none opacity-[0.02]"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, #F43A09, transparent)' }} />

      {/* Hero */}
      <section className="pt-20 md:pt-24 pb-16 md:pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.04]">
          <svg className="w-full h-full" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d="M 0 250 Q 200 230 400 250 T 800 240 T 1200 260"
              fill="none" stroke="#1A1A2E" strokeWidth="0.8" />
            <path d="M 0 270 Q 200 290 400 260 T 800 280 T 1200 250"
              fill="none" stroke="#1A1A2E" strokeWidth="0.5" />
            <path d="M 0 230 Q 200 210 400 240 T 800 220 T 1200 270"
              fill="none" stroke="#1A1A2E" strokeWidth="0.35" />
            <line x1="80" y1="120" x2="80" y2="124" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.06" />
            <line x1="200" y1="180" x2="204" y2="180" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.05" />
            <circle cx="900" cy="160" r="0.8" fill="#F43A09" opacity="0.04" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-xs font-semibold text-orange-primary tracking-[0.25em] uppercase mb-3">
            Panduan
          </p>
          <h1 className="text-[clamp(32px,5vw,56px)] font-display font-extrabold leading-[1.05] tracking-tight text-navy mb-3">
            Panduan Aegis
          </h1>
          <p className="text-base md:text-lg text-navy-70 max-w-lg mx-auto leading-relaxed">
            Temukan jawaban tentang penilaian, hasil, dan penggunaan Aegis.
          </p>
        </div>
      </section>

      {/* Aegis Knowledge Index */}
      <section className="pb-36 md:pb-44">
        <div className="max-w-4xl mx-auto px-4 md:px-8 lg:px-12">
          {/* Category navigation */}
          <div className="flex gap-2 md:gap-3 mb-8 md:mb-10 overflow-x-auto" role="tablist" aria-label="Kategori FAQ">
            {CATEGORIES.map((cat, i) => (
              <button
                key={cat.key}
                role="tab"
                aria-selected={activeCategory === cat.key}
                onClick={() => { setActiveCategory(cat.key); setOpenIndex(null) }}
                className={`flex items-center gap-2 px-4 md:px-5 py-2 md:py-2.5 text-xs font-semibold rounded-lg transition-all duration-300 whitespace-nowrap flex-shrink-0 ${
                  activeCategory === cat.key
                    ? 'bg-orange-primary text-white shadow-[0_1px_6px_rgba(244,58,9,0.12)]'
                    : 'bg-bg-subtle text-navy-60 hover:bg-bg-card hover:text-navy border border-transparent'
                }`}
              >
                <span className={`text-[9px] font-medium tracking-wider ${activeCategory === cat.key ? 'text-white/60' : 'text-navy-30'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {cat.label}
              </button>
            ))}
          </div>

          {/* Knowledge Index accordion */}
          <div role="tabpanel" className="bg-bg-card rounded-xl border border-border shadow-sm p-4 md:p-6">
            {currentFaqs.length === 0 ? (
              <p className="text-sm text-navy-40 text-center py-8">Tidak ada pertanyaan untuk kategori ini.</p>
            ) : (
              currentFaqs.map((item, idx) => (
                <AccordionItem
                  key={idx}
                  item={item}
                  isOpen={openIndex === idx}
                  onToggle={() => handleToggle(idx)}
                  idx={idx}
                />
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default PanduanPage
