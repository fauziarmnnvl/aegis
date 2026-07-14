import type { Region } from '../../types'
import { formatProvinceName, formatRegionName, getRegionSearchIndex, normalizeSearchText } from '../../utils/presenters'

interface RegionSelectionStepProps {
  regions: Region[]
  selectedRegion: Region | null
  searchQuery: string
  regionError: string
  loading?: boolean
  onSearchChange: (value: string) => void
  onSelectRegion: (code: string) => void
  onContinue: () => void
}

const RegionSelectionStep = ({
  regions,
  selectedRegion,
  searchQuery,
  regionError,
  loading = false,
  onSearchChange,
  onSelectRegion,
  onContinue,
}: RegionSelectionStepProps) => {
  const normalizedQuery = normalizeSearchText(searchQuery)
  const filtered = regions.filter((r) => {
    if (!searchQuery) return true
    const words = normalizedQuery.split(' ').filter(Boolean)
    const index = getRegionSearchIndex(r)
    return words.every((word) => index.includes(word))
  })

  const highlight = (text: string) => {
    const query = searchQuery.trim()
    if (!query) return text
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const parts = text.split(new RegExp(`(${escaped})`, 'ig'))
    return parts.map((part, idx) => (
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={idx} className="bg-orange-pale text-orange-primary rounded px-0.5">{part}</mark>
        : part
    ))
  }

  return (
    <div className="min-h-[80vh] px-4 py-12 max-w-3xl mx-auto">
      <div className="mb-10">
        <p className="text-sm font-semibold text-orange-primary uppercase tracking-wide mb-2">
          Langkah 1 dari 3
        </p>
        <h1 className="text-h2 text-navy">Pilih Wilayah</h1>
        <p className="text-body text-navy-70 mt-2">
          Mulai dari wilayah tempat tinggal Anda agar Aegis bisa membaca konteks lokalnya.
        </p>
      </div>

      <div className="relative mb-6">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Cari kabupaten atau kota..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-bg-card text-navy text-sm focus:outline-none focus:border-orange-primary focus:ring-1 focus:ring-orange-primary/30"
        />
      </div>

      {regionError && (
        <p className="text-xs text-orange-primary mb-3">{regionError}</p>
      )}

      <div className="space-y-1 mb-8 max-h-[400px] overflow-y-auto">
        {loading && (
          <div className="text-center text-sm text-navy-40 py-8">
            Memuat daftar wilayah...
          </div>
        )}
        {!loading && filtered.map((region) => {
          const isSelected = selectedRegion?.code === region.code
          const regionName = formatRegionName(region)
          const provinceName = formatProvinceName(region.province)
          return (
            <button
              key={region.code}
              onClick={() => onSelectRegion(region.code)}
              className={`w-full text-left flex items-center gap-4 px-4 py-4 rounded-lg border transition-all duration-200 ${
                isSelected
                  ? 'border-orange-primary bg-orange-pale/40'
                  : 'border-border bg-bg-card hover:border-orange-light hover:bg-orange-pale/20'
              }`}
            >
              <svg
                className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  isSelected ? 'text-orange-primary' : 'text-navy-40'
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium transition-colors ${
                  isSelected ? 'text-orange-primary' : 'text-navy'
                }`}>
                  {highlight(regionName)}
                </p>
                <p className="text-xs text-navy-40">{highlight(provinceName)}</p>
              </div>
              {isSelected && (
                <div className="w-6 h-6 rounded-full bg-orange-primary flex items-center justify-center flex-shrink-0">
                  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
              )}
            </button>
          )
        })}
        {!loading && filtered.length === 0 && (
          <p className="text-center text-sm text-navy-40 py-8">
            Tidak ada wilayah yang sesuai.
          </p>
        )}
      </div>

      <button
        onClick={onContinue}
        disabled={!selectedRegion}
        className="w-full py-3 bg-orange-primary text-white font-semibold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-primary/90 transition-colors"
      >
        Lanjut
      </button>
    </div>
  )
}

export default RegionSelectionStep
