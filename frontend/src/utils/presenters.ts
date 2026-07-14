import type { HistoryAnswerRecord, QuestionOption, Region, SimpleQuestion } from '../types'

const SMALL_WORDS = new Set(['dan', 'di', 'ke', 'dari'])

const knownCityNames = new Set([
  'banda aceh',
  'langsa',
  'lhokseumawe',
  'sabang',
  'subulussalam',
  'padang',
  'solok',
  'sawahlunto',
  'padang panjang',
  'bukittinggi',
  'payakumbuh',
  'pariaman',
  'jakarta',
  'bogor',
  'depok',
  'tangerang',
  'bekasi',
  'bandung',
  'cimahi',
  'cirebon',
  'semarang',
  'surakarta',
  'yogyakarta',
  'surabaya',
  'malang',
  'denpasar',
  'mataram',
  'kupang',
  'pontianak',
  'banjarmasin',
  'samarinda',
  'balikpapan',
  'makassar',
  'palu',
  'kendari',
  'manado',
  'ambon',
  'ternate',
  'jayapura',
])

const questionCopy: Record<string, string> = {
  GH01: 'Dalam beberapa tahun terakhir, seberapa sering Anda merasakan gempa di tempat tinggal Anda?',
  GH02: 'Kalau gempa terjadi, seberapa kuat guncangan yang biasanya terasa?',
  GH03: 'Pernahkah Anda mendapat informasi bahwa wilayah Anda termasuk daerah rawan gempa?',
  GH04: 'Dalam beberapa tahun terakhir, apakah gempa pernah menyebabkan kerusakan di sekitar Anda?',
  GV01: 'Menurut Anda, seberapa siap bangunan di sekitar tempat tinggal menghadapi gempa?',
  GV02: 'Apakah di sekitar Anda banyak warga yang membutuhkan bantuan khusus saat darurat?',
  GC01: 'Seberapa paham Anda tentang apa yang perlu dilakukan saat gempa terjadi?',
  GC02: 'Apakah jalur evakuasi, titik kumpul, atau latihan gempa mudah ditemukan di lingkungan Anda?',
  BH01: 'Seberapa sering wilayah tempat tinggal Anda mengalami banjir?',
  BH02: 'Saat banjir terjadi, biasanya air naik sampai setinggi apa?',
  BH03: 'Seberapa dekat rumah Anda dengan sungai, saluran besar, atau area yang mudah tergenang?',
  BH04: 'Biasanya, berapa lama banjir bertahan di wilayah Anda?',
  BV01: 'Apakah banyak rumah atau fasilitas umum di sekitar Anda berada di area yang mudah tergenang?',
  BV02: 'Apakah banyak warga rentan tinggal di area yang rawan banjir?',
  BC01: 'Seberapa paham Anda tentang langkah yang perlu dilakukan saat banjir?',
  BC02: 'Apakah peringatan dini atau tempat evakuasi banjir tersedia di wilayah Anda?',
  LH01: 'Seberapa sering tanah longsor terjadi di wilayah Anda?',
  LH02: 'Bagaimana kondisi lokasi tempat tinggal Anda dari sisi kemiringan tanah?',
  LH03: 'Seberapa sering wilayah Anda mengalami hujan lebat yang berlangsung lama?',
  LH04: 'Apakah Anda melihat retakan tanah atau tanda tanah bergerak di sekitar tempat tinggal?',
  LV01: 'Apakah ada rumah atau fasilitas umum yang berada dekat lereng atau tebing?',
  LV02: 'Apakah banyak warga rentan tinggal di area yang rawan longsor?',
  LC01: 'Seberapa paham Anda tentang langkah yang perlu dilakukan saat terjadi longsor?',
  LC02: 'Apakah jalur evakuasi atau kegiatan kesiapsiagaan longsor tersedia di wilayah Anda?',
}

const optionCopyByValue: Record<string, Record<number, string>> = {
  GH01: {
    10: 'Hampir tidak pernah',
    30: 'Jarang, kurang dari sekali dalam 5 tahun',
    50: 'Sesekali, sekitar 1 kali dalam 2-5 tahun',
    70: 'Hampir setiap tahun',
    90: 'Beberapa kali dalam setahun',
  },
  GH02: {
    10: 'Hampir tidak terasa',
    30: 'Terasa ringan',
    50: 'Terasa sedang',
    70: 'Terasa kuat',
    90: 'Sangat kuat, sampai sulit berdiri',
  },
  GH03: {
    10: 'Belum pernah mendengar informasi itu',
    30: 'Pernah mendengar, tetapi jarang',
    50: 'Kadang mendapat informasi seperti itu',
    70: 'Sering mendapat informasi seperti itu',
    90: 'Sangat sering dan sudah umum diketahui',
  },
  GH04: {
    10: 'Tidak pernah ada kerusakan',
    30: 'Pernah ada kerusakan ringan',
    50: 'Pernah ada kerusakan sedang',
    70: 'Pernah ada kerusakan berat',
    90: 'Pernah ada kerusakan sangat berat',
  },
}

const genericOptionCopy: Record<string, string> = {
  'Tidak Pernah': 'Hampir tidak pernah',
  Jarang: 'Jarang terjadi',
  'Kadang-kadang': 'Kadang terjadi',
  Sering: 'Cukup sering',
  'Sangat Sering': 'Sangat sering',
  Sedikit: 'Sedikit',
  Banyak: 'Banyak',
  'Sangat Banyak': 'Sangat banyak',
  'Sangat Sedikit': 'Hampir tidak ada',
  Sedang: 'Cukup banyak',
  'Tidak Tahu': 'Belum tahu',
  'Kurang Tahu': 'Masih kurang tahu',
  'Cukup Tahu': 'Cukup tahu',
  'Sangat Paham': 'Sangat paham',
  'Tidak Ada': 'Belum tersedia',
  'Hampir Tidak Terasa': 'Hampir tidak terasa',
  'Getaran Ringan': 'Terasa ringan',
  'Getaran Sedang': 'Terasa sedang',
  'Getaran Kuat': 'Terasa kuat',
  'Sangat Kuat hingga Sulit Berdiri': 'Sangat kuat, sampai sulit berdiri',
  Campuran: 'Sebagian siap, sebagian belum',
  Lengkap: 'Sudah lengkap',
  'Sangat Lengkap': 'Sangat lengkap',
  'Ada tetapi Terbatas': 'Ada, tetapi masih terbatas',
  'Cukup Tersedia': 'Cukup tersedia',
  'Ada tetapi Sulit Digunakan': 'Ada, tetapi sulit digunakan',
  'Ada dan Cukup Baik': 'Ada dan cukup mudah digunakan',
  'Sangat Lengkap dan Rutin Digunakan': 'Sangat lengkap dan rutin digunakan',
  'Tidak Ada Genangan': 'Tidak ada genangan',
  'Setinggi Mata Kaki': 'Sekitar mata kaki',
  'Setinggi Lutut': 'Sekitar lutut',
  'Setinggi Pinggang': 'Sekitar pinggang',
  'Setinggi Dada atau Lebih': 'Setinggi dada atau lebih',
  'Tidak Dekat': 'Tidak dekat',
  'Agak Jauh': 'Agak jauh',
  'Cukup Dekat': 'Cukup dekat',
  Dekat: 'Dekat',
  'Sangat Dekat': 'Sangat dekat',
  Datar: 'Datar',
  'Agak Landai': 'Agak landai',
  Berbukit: 'Berbukit',
  'Lereng Curam': 'Lereng curam',
  'Sangat Curam': 'Sangat curam',
  'Sangat Jarang': 'Sangat jarang',
  'Tidak Ada Retakan': 'Tidak terlihat retakan',
  'Retakan Kecil': 'Ada retakan kecil',
  'Retakan Mulai Terlihat': 'Retakan mulai terlihat',
  'Retakan Jelas': 'Retakan terlihat jelas',
  'Retakan Banyak dan Lebar': 'Retakan banyak dan lebar',
}

export function toTitleCase(value: string): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ')
}

export function normalizeSearchText(value: string): string {
  return String(value || '')
    .toLowerCase()
    .replace(/\bkabupaten\b/g, 'kab')
    .replace(/\bkab\.\b/g, 'kab')
    .replace(/\bkota\b/g, 'kota')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function inferRegionType(region: Region): string {
  if (region.city_type) return region.city_type
  const raw = normalizeSearchText(region.city_or_regency)
  if (raw.startsWith('kota ')) return 'Kota'
  if (raw.startsWith('kab ') || raw.startsWith('kabupaten ')) return 'Kabupaten'
  return knownCityNames.has(raw) ? 'Kota' : 'Kabupaten'
}

export function formatProvinceName(province: string): string {
  return toTitleCase(province)
}

export function formatRegionName(region: Region): string {
  const type = inferRegionType(region)
  const cleanName = region.city_or_regency
    .replace(/^kabupaten\s+/i, '')
    .replace(/^kab\.?\s+/i, '')
    .replace(/^kota\s+/i, '')
  const name = toTitleCase(cleanName)
  return type.toLowerCase().startsWith('kota') ? `Kota ${name}` : `Kabupaten ${name}`
}

export function getRegionSearchIndex(region: Region): string {
  const display = formatRegionName(region)
  const province = formatProvinceName(region.province)
  const clean = display.replace(/^Kabupaten\s+/i, '').replace(/^Kota\s+/i, '')
  const variants = [
    display,
    clean,
    `${clean} ${display.startsWith('Kota') ? 'Kota' : 'Kabupaten'}`,
    `${clean} ${display.startsWith('Kota') ? 'Kota' : 'Kab'}`,
    `${display.startsWith('Kota') ? 'Kota' : 'Kabupaten'} ${clean}`,
    `${display.startsWith('Kota') ? 'Kota' : 'Kab'} ${clean}`,
    province,
  ]
  return variants.map(normalizeSearchText).join(' ')
}

export function humanizeQuestion(question: SimpleQuestion): string {
  return questionCopy[question.code] || question.question_text
}

export function humanizeOption(question: SimpleQuestion, option: QuestionOption): string {
  const valueCopy = optionCopyByValue[question.code]?.[option.mapped_value]
  return valueCopy || genericOptionCopy[option.text] || option.text
}

export function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    HAZARD: 'Kondisi bahaya',
    BAHAYA: 'Kondisi bahaya',
    VULNERABILITY: 'Kerentanan sekitar',
    KERENTANAN: 'Kerentanan sekitar',
    CAPACITY: 'Kesiapsiagaan',
    KAPASITAS: 'Kesiapsiagaan',
  }
  return labels[category] || category
}

export function scoreBand(score: number): string {
  if (score >= 80) return 'Sangat tinggi'
  if (score >= 65) return 'Tinggi'
  if (score >= 45) return 'Sedang'
  if (score >= 25) return 'Rendah'
  return 'Sangat rendah'
}

export function explainAnswerContribution(item: HistoryAnswerRecord): string {
  const band = scoreBand(item.selectedValue).toLowerCase()
  const category = categoryLabel(item.hvcCategory).toLowerCase()
  if (item.hvcCategory === 'CAPACITY' || item.hvcCategory === 'KAPASITAS') {
    return `Jawaban ini menunjukkan kondisi ${category} pada kategori ${band}. Nilainya dipakai untuk membaca seberapa siap tindakan darurat dapat dilakukan.`
  }
  return `Jawaban ini memberi kontribusi ${band} pada aspek ${category}. Nilainya membantu Aegis membaca kondisi wilayah dan lingkungan sekitar.`
}
