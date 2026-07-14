import { useState, useCallback } from 'react'

interface FaqItem {
  q: string
  a: string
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
    },
    {
      q: 'Risiko apa saja yang dapat dinilai?',
      a: 'Gempa bumi, banjir, tanah longsor, kebakaran hutan dan lahan, serta letusan gunung berapi.',
    },
    {
      q: 'Bagaimana cara memulai penilaian?',
      a: 'Pilih wilayah, tentukan risiko yang ingin dipahami, lalu jawab beberapa pertanyaan tentang kondisi yang kamu ketahui.',
    },
  ],
  penilaian: [
    {
      q: 'Bagaimana cara menjawab pertanyaan?',
      a: 'Jawab berdasarkan kondisi yang benar-benar kamu ketahui atau alami.',
    },
    {
      q: 'Mengapa Aegis menanyakan beberapa jenis kondisi?',
      a: 'Karena gambaran risiko dapat dipengaruhi oleh berbagai kondisi yang saling berkaitan.',
    },
    {
      q: 'Bisakah saya menilai lebih dari satu risiko?',
      a: 'Ya. Setelah melihat hasil satu risiko, kamu dapat kembali dan memilih risiko lain untuk dinilai.',
    },
  ],
  hasil: [
    {
      q: 'Apa arti skor risiko?',
      a: 'Skor memberikan gambaran tingkat risiko berdasarkan kondisi yang diberikan. Skor bukan prediksi pasti tentang terjadinya bencana.',
    },
    {
      q: 'Mengapa hasil saya bisa berbeda dengan orang lain di wilayah yang sama?',
      a: 'Karena kondisi lingkungan, pengalaman, akses, dan kesiapan setiap orang dapat berbeda.',
    },
    {
      q: 'Apakah hasil penilaian bisa berubah?',
      a: 'Ya. Perubahan kondisi atau jawaban dapat menghasilkan gambaran yang berbeda.',
    },
    {
      q: 'Di mana saya dapat melihat hasil sebelumnya?',
      a: 'Hasil sebelumnya tersedia melalui halaman Riwayat.',
    },
  ],
  tentang: [
    {
      q: 'Apakah Aegis memberikan peringatan bencana?',
      a: 'Tidak. Aegis membantu memahami gambaran risiko dan bukan sistem peringatan darurat.',
    },
    {
      q: 'Bagaimana Aegis mengolah penilaian?',
      a: 'Aegis menggunakan sistem berbasis aturan untuk mengolah berbagai kondisi yang diberikan menjadi gambaran risiko yang lebih mudah dipahami.',
    },
    {
      q: 'Apakah Aegis menggantikan informasi resmi?',
      a: 'Tidak. Untuk kondisi darurat dan peringatan terkini, pengguna tetap perlu mengikuti informasi resmi yang berlaku.',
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
    <div className={`border-b border-border last:border-b-0 transition-colors duration-300 ${
      isOpen
        ? 'bg-orange-pale/15 border-l-2 border-l-orange-primary/35'
        : 'border-l-2 border-l-transparent'
    }`}>
      <button
        id={`${id}-trigger`}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        className="w-full grid grid-cols-[32px_1fr_28px] md:grid-cols-[40px_1fr_32px] gap-2 md:gap-3 py-3 md:py-4 text-left group items-start"
      >
        <span className={`text-[10px] font-medium mt-0.5 transition-colors duration-300 ${isOpen ? 'text-orange-primary' : 'text-navy-40'}`}>
          {String(idx + 1).padStart(2, '0')}
        </span>
        <span className={`text-sm leading-snug transition-colors duration-300 ${
          isOpen ? 'text-navy font-semibold' : 'text-navy-70 group-hover:text-navy'
        }`}>
          {item.q}
        </span>
        <span className={`w-4 h-4 mt-0.5 justify-self-end flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-full h-full text-navy-40">
            <line x1="3" y1="8" x2="13" y2="8" />
            <line x1="8" y1="3" x2="8" y2="13" className={`transition-opacity duration-300 ${isOpen ? 'opacity-0' : ''}`} />
          </svg>
        </span>
      </button>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        className={`overflow-hidden transition-all duration-300 ease-out`}
        style={{ maxHeight: isOpen ? '200px' : '0', opacity: isOpen ? 1 : 0 }}
      >
        <p className="pb-4 md:pb-5 grid grid-cols-[32px_1fr_28px] md:grid-cols-[40px_1fr_32px] gap-2 md:gap-3 pl-0">
          <span />
          <span className="text-sm text-navy-70 leading-relaxed max-w-lg">{item.a}</span>
          <span />
        </p>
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
