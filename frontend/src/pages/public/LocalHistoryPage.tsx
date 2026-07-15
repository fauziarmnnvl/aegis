import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory, deleteHistoryItem, clearHistory } from '../../services/localHistoryService'
import { exportPdf } from '../../services/assessmentService'
import toast from 'react-hot-toast'
import RiskBadge from '../../components/RiskBadge'
import type { HistoryItem, RiskCategoryName, DisasterResult } from '../../types'
import { normalizeRiskCategory } from '../../types'

const RISK_COLORS: Record<RiskCategoryName, string> = {
  'Rendah': '#68D388',
  'Sedang': '#FFB766',
  'Tinggi': '#F49B5C',
  'Sangat Tinggi': '#F43A09',
}

const HistoryItemCard = ({
  item,
  onDelete,
  onView,
}: {
  item: HistoryItem
  onDelete: () => void
  onView: () => void
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  const handleExportPdf = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setMenuOpen(false)
    if (isExporting) return
    
    setIsExporting(true)
    const toastId = toast.loading('Menyiapkan dokumen PDF...')
    
    try {
      const payload = {
        region_code: item.region_code,
        disaster_type_ids: item.disaster_types,
        answers: item.answer_records.map(a => ({
          question_id: a.questionId,
          selected_option_value: a.selectedValue
        }))
      }
      
      const blob = await exportPdf(payload)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const dateStr = new Date(item.date).toISOString().split('T')[0]
      const dName = item.results.map(r => r.disaster_name).join('-').toLowerCase().replace(/\s+/g, '-')
      a.download = `aegis-riwayat-${dName}-${dateStr}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast.success('PDF berhasil diunduh', { id: toastId })
    } catch (err) {
      console.error(err)
      toast.error('Gagal mengunduh PDF', { id: toastId })
    } finally {
      setIsExporting(false)
    }
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setMenuOpen(false)
    onDelete()
  }

  const dateObj = new Date(item.date)
  const dateStr = dateObj.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
  const timeStr = dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

  const worstResult = item.results.reduce((worst, r) => {
    const order: RiskCategoryName[] = ['Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi']
    const catR = normalizeRiskCategory(r.risk_category)
    const catW = worst ? normalizeRiskCategory(worst.risk_category) : null
    
    if (!worst) return r
    if (order.indexOf(catR) > order.indexOf(catW!)) return r
    if (order.indexOf(catR) === order.indexOf(catW!) && r.risk_index > worst.risk_index) return r
    return worst
  }, null as DisasterResult | null)

  const strokeColor = worstResult ? RISK_COLORS[normalizeRiskCategory(worstResult.risk_category)] : '#999'
  const disasterNames = item.results.map(r => r.disaster_name).join(' & ')
  const riskIndex = worstResult ? worstResult.risk_index.toFixed(0) : '0'
  const riskCategory = worstResult ? normalizeRiskCategory(worstResult.risk_category) : 'Sedang'

  return (
    <div 
      className="relative flex flex-col justify-between bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-200 ease-out transform hover:-translate-y-1 hover:border-orange-pale/50 group overflow-visible cursor-pointer min-h-[170px]"
      onClick={onView}
    >
      {/* Topographic/Signal Accent (clipped to card) */}
      <div className="absolute top-0 left-0 right-0 h-16 opacity-30 pointer-events-none overflow-hidden rounded-t-2xl z-0">
        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0 20 Q 100 40 200 20 T 400 20" fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.3"/>
          <path d="M0 35 Q 150 60 250 35 T 400 35" fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.15"/>
          <path d="M0 50 Q 80 70 180 50 T 400 50" fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.1"/>
        </svg>
      </div>

      <div className="p-5 flex-1 flex flex-col z-10">
        {/* Header: Icon + Disaster */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2 text-navy-60">
            <svg className="w-4 h-4 text-orange-primary/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 12h4l3-9 5 18 3-9h5" />
            </svg>
            <span className="text-[12px] font-semibold tracking-wide uppercase">{disasterNames}</span>
          </div>
          
          {/* Action Menu (...) */}
          <div className="relative" ref={menuRef}>
            <button 
              aria-label="Tampilkan menu opsi"
              aria-expanded={menuOpen}
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen) }}
              className="p-1.5 -mr-1.5 text-navy-40 hover:text-navy hover:bg-bg-subtle rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/30"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-border shadow-lg rounded-xl overflow-hidden py-1 z-50 animate-fade-in origin-top-right">
                <button 
                  onClick={handleExportPdf}
                  className="w-full text-left px-4 py-2 text-[13px] font-medium text-navy-70 hover:bg-bg-subtle hover:text-navy flex items-center gap-2"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Unduh PDF
                </button>
                <div className="h-px bg-border my-1"></div>
                <button 
                  onClick={handleDeleteClick}
                  className="w-full text-left px-4 py-2 text-[13px] font-medium text-red-500 hover:bg-red-50 flex items-center gap-2"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  Hapus
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Region & Risk Grid */}
        <div className="flex justify-between items-start flex-1 gap-4">
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="text-lg font-display font-bold text-navy truncate leading-tight">
              {item.region_name}
            </h3>
            <p className="text-[13px] text-navy-50 mt-1 truncate">
              {item.region_province}
            </p>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-3xl font-display font-bold text-navy leading-none mb-1.5" style={{ color: strokeColor }}>
              {riskIndex}
            </div>
            <RiskBadge category={riskCategory} size="sm" />
          </div>
        </div>
      </div>

      {/* Footer: Date & Primary Action */}
      <div className="px-5 py-3.5 bg-bg-card/50 border-t border-border/50 flex items-center justify-between z-10 group-hover:bg-orange-pale/5 rounded-b-2xl transition-colors">
        <div className="flex items-center gap-1.5 text-navy-40 text-[11px] font-medium">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          {dateStr} • {timeStr} WIB
        </div>
        <div className="text-[12px] font-bold text-orange-primary opacity-80 group-hover:opacity-100 flex items-center gap-1 transition-all">
          Lihat Detail
          <svg className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14" />
            <path d="M12 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>
  )
}

const LocalHistoryPage = () => {
  const navigate = useNavigate()
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory())
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [clearConfirm, setClearConfirm] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Timeline Navigation States
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
  const [visibleLimits, setVisibleLimits] = useState<Record<string, number>>({})

  useEffect(() => {
    // Memberikan impresi loading yang halus sebelum me-render list panjang
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 400)
    return () => clearTimeout(timer)
  }, [])
  
  // States for Search, Filter, Sort
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('Semua')
  const [sortType, setSortType] = useState('Terbaru')

  const sortOptions = [
    'Terbaru',
    'Terlama',
    'Risiko Tertinggi',
    'Risiko Terendah',
    'Nama Wilayah (A-Z)',
    'Nama Wilayah (Z-A)'
  ]

  // Processing Data (Search, Filter, Sort)
  const processedHistory = useMemo(() => {
    let result = history.filter(item => {
      const matchSearch = item.region_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.region_province.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.results.some(r => r.disaster_name.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchFilter = selectedFilter === 'Semua' || item.results.some(r => r.disaster_name === selectedFilter)
      return matchSearch && matchFilter
    })

    result = result.sort((a, b) => {
      const timeA = new Date(a.date).getTime()
      const timeB = new Date(b.date).getTime()
      
      switch (sortType) {
        case 'Terbaru':
          return timeB - timeA
        case 'Terlama':
          return timeA - timeB
        case 'Risiko Tertinggi': {
          const maxA = Math.max(...a.results.map(r => r.risk_index), 0)
          const maxB = Math.max(...b.results.map(r => r.risk_index), 0)
          if (maxB !== maxA) return maxB - maxA
          return timeB - timeA // Fallback to terbaru jika skor sama
        }
        case 'Risiko Terendah': {
          const minA = Math.min(...a.results.map(r => r.risk_index), Infinity)
          const minB = Math.min(...b.results.map(r => r.risk_index), Infinity)
          if (minA !== minB) return minA - minB
          return timeB - timeA // Fallback to terbaru jika skor sama
        }
        case 'Nama Wilayah (A-Z)':
          return a.region_name.localeCompare(b.region_name)
        case 'Nama Wilayah (Z-A)':
          return b.region_name.localeCompare(a.region_name)
        default:
          return 0
      }
    })

    return result
  }, [history, searchQuery, selectedFilter, sortType])

  // Filter options based on OVERALL history
  const filterOptions = useMemo(() => {
    const types = new Set<string>()
    history.forEach(h => h.results.forEach(r => types.add(r.disaster_name)))
    return ['Semua', ...Array.from(types).sort()]
  }, [history])

  // Derived Statistics based on PROCESSED history
  const totalPenilaian = processedHistory.length
  const wilayahUnik = useMemo(() => new Set(processedHistory.map(h => `${h.region_name}|${h.region_province}`)).size, [processedHistory])
  const jenisBencanaAktif = useMemo(() => {
    const types = new Set<string>()
    processedHistory.forEach(h => h.results.forEach(r => types.add(r.disaster_name)))
    return types.size
  }, [processedHistory])

  const handleView = (id: string) => {
    navigate(`/riwayat/${id}`)
  }

  const handleDelete = (id: string) => {
    deleteHistoryItem(id)
    setHistory(getHistory())
    setDeleteConfirm(null)
    toast.success('Riwayat berhasil dihapus.')
  }

  const handleClear = () => {
    clearHistory()
    setHistory([])
    setClearConfirm(false)
    toast.success('Seluruh riwayat berhasil dihapus.')
  }

  // Grouping by Date
  const groupedHistory = useMemo(() => {
    const groups: { label: string; items: HistoryItem[] }[] = []
    
    // Stable check for "Today" and "Yesterday"
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    const tempGroups: Record<string, HistoryItem[]> = {}
    
    processedHistory.forEach(item => {
      const date = new Date(item.date)
      date.setHours(0, 0, 0, 0)
      
      let label = ''
      if (date.getTime() === today.getTime()) {
        label = 'Hari Ini'
      } else if (date.getTime() === yesterday.getTime()) {
        label = 'Kemarin'
      } else {
        label = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      }
      
      if (!tempGroups[label]) tempGroups[label] = []
      tempGroups[label].push(item)
    })
    
    // Preserve original sort order of groups by adding them sequentially
    const seen = new Set<string>()
    processedHistory.forEach(item => {
      const date = new Date(item.date)
      date.setHours(0, 0, 0, 0)
      let label = ''
      if (date.getTime() === today.getTime()) {
        label = 'Hari Ini'
      } else if (date.getTime() === yesterday.getTime()) {
        label = 'Kemarin'
      } else {
        label = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      }
      if (!seen.has(label)) {
        seen.add(label)
        groups.push({ label, items: tempGroups[label] })
      }
    })
    
    return groups
  }, [processedHistory])

  // Auto-initialize group states without destroying existing user toggles
  useEffect(() => {
    if (groupedHistory.length === 0) return

    setExpandedGroups(prev => {
      const next = { ...prev }
      let hasSetDefaultExpanded = false

      groupedHistory.forEach(group => {
        if (next[group.label] === undefined) {
          // Default expansion logic for NEW groups
          if (group.label === 'Hari Ini') {
            next[group.label] = true
            hasSetDefaultExpanded = true
          } else if (group.label === 'Kemarin' && !groupedHistory.some(g => g.label === 'Hari Ini')) {
            next[group.label] = true
            hasSetDefaultExpanded = true
          } else {
            next[group.label] = false
          }
        }
      })

      return next
    })

    setVisibleLimits(prev => {
      const next = { ...prev }
      groupedHistory.forEach(group => {
        if (next[group.label] === undefined) {
          next[group.label] = 4 // Initial limit is 4 cards
        }
      })
      return next
    })
  }, [groupedHistory])

  const toggleGroup = (label: string) => {
    setExpandedGroups(prev => ({ ...prev, [label]: !prev[label] }))
  }

  const loadMore = (label: string) => {
    setVisibleLimits(prev => ({ ...prev, [label]: (prev[label] || 4) + 4 }))
  }

  if (history.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-bg-base">
        <div className="text-center max-w-md w-full p-8 md:p-12 rounded-3xl border border-border bg-white shadow-sm transition-all">
          <div className="w-24 h-24 mx-auto mb-8 relative">
            <div className="absolute inset-0 bg-orange-pale/30 rounded-full animate-pulse" />
            <svg className="absolute inset-0 w-full h-full text-orange-primary opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <path d="M9 3v18" />
              <path d="M14 9h4" />
              <path d="M14 15h4" />
            </svg>
          </div>
          <h2 className="text-2xl font-display font-bold text-navy mb-4 tracking-tight">Belum Ada Riwayat Penilaian</h2>
          <p className="text-[15px] text-navy-60 leading-relaxed mb-10">
            Hasil penilaian risiko yang Anda lakukan akan otomatis disimpan pada browser ini sehingga dapat dibuka kembali kapan saja.
          </p>
          <button
            onClick={() => navigate('/cek-risiko')}
            className="inline-flex items-center justify-center h-14 px-8 bg-orange-primary hover:bg-orange-600 text-white font-bold rounded-full transition-all duration-300 transform hover:-translate-y-1 shadow-[0_8px_20px_rgba(249,115,22,0.2)] focus:outline-none focus:ring-2 focus:ring-orange-500/50 mb-4"
          >
            Mulai Penilaian
          </button>
          <p className="text-[13px] text-navy-40 font-medium">
            Riwayat hanya tersimpan pada browser dan perangkat ini.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative bg-bg-base">
      {/* Depth 1: Ambient warm field */}
      <div className="absolute top-0 left-0 right-0 h-[60vh] pointer-events-none opacity-[0.02]"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, #F43A09, transparent)' }} />

      {/* Hero Section */}
      <section className="pt-20 md:pt-24 pb-16 md:pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.04]">
          <svg className="w-full h-full" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d="M 0 250 Q 200 230 400 250 T 800 240 T 1200 260" fill="none" stroke="#1A1A2E" strokeWidth="0.8" />
            <path d="M 0 270 Q 200 290 400 260 T 800 280 T 1200 250" fill="none" stroke="#1A1A2E" strokeWidth="0.5" />
            <path d="M 0 230 Q 200 210 400 240 T 800 220 T 1200 270" fill="none" stroke="#1A1A2E" strokeWidth="0.35" />
            <line x1="80" y1="120" x2="80" y2="124" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.06" />
            <line x1="200" y1="180" x2="204" y2="180" stroke="#1A1A2E" strokeWidth="0.3" opacity="0.05" />
            <circle cx="900" cy="160" r="0.8" fill="#F43A09" opacity="0.04" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-xs font-semibold text-orange-primary tracking-[0.25em] uppercase mb-3">
            RIWAYAT
          </p>
          <h1 className="text-[clamp(32px,5vw,56px)] font-display font-extrabold leading-[1.05] tracking-tight text-navy mb-3">
            Riwayat Penilaian
          </h1>
          <p className="text-base md:text-lg text-navy-70 max-w-lg mx-auto leading-relaxed">
            Lihat kembali seluruh hasil penilaian risiko yang pernah Anda lakukan.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="pb-36 md:pb-44 relative z-10">
        <div className="max-w-[1000px] mx-auto px-4 md:px-8">
          
          {/* BAGIAN 2 — RINGKASAN STATISTIK */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="bg-white p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-bg-subtle flex items-center justify-center text-navy-60">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-navy-40 uppercase tracking-widest mb-1">Jumlah Penilaian</p>
              <p className="text-2xl font-display font-bold text-navy leading-none">{totalPenilaian}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-bg-subtle flex items-center justify-center text-navy-60">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-navy-40 uppercase tracking-widest mb-1">Wilayah Dinilai</p>
              <p className="text-2xl font-display font-bold text-navy leading-none">{wilayahUnik}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-bg-subtle flex items-center justify-center text-navy-60">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-navy-40 uppercase tracking-widest mb-1">Jenis Bencana</p>
              <p className="text-2xl font-display font-bold text-navy leading-none">{jenisBencanaAktif}</p>
            </div>
          </div>
        </div>

        {/* BAGIAN 3, 4, 5 — SEARCH, FILTER, SORT */}
        <div className="flex flex-col gap-6 mb-12">
          
          {/* Toolbar: Search, Sort, Delete All */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:max-w-md flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-navy-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Cari wilayah atau jenis bencana..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-border rounded-full text-[14px] text-navy placeholder:text-navy-30 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
              />
            </div>

            {/* Sort & Delete All Actions */}
            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto hide-scrollbar pb-2 md:pb-0">
              <div className="relative group z-20 flex-shrink-0">
                <select
                  aria-label="Urutkan riwayat"
                  value={sortType}
                  onChange={(e) => setSortType(e.target.value)}
                  className="appearance-none bg-white border border-border rounded-full px-4 py-3.5 pr-10 text-[13px] font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-navy-40">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </div>

              <button
                onClick={() => setClearConfirm(true)}
                className="flex-shrink-0 text-[13px] font-bold text-red-500 hover:text-white hover:bg-red-500 transition-colors flex items-center gap-2 px-4 py-3.5 bg-red-50 rounded-full border border-red-200/50 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
                <span className="hidden sm:inline">Hapus Semua</span>
              </button>
            </div>
          </div>

          {/* Filter */}
          <div className="flex overflow-x-auto pb-2 md:pb-0 hide-scrollbar gap-2 -mx-4 px-4 md:mx-0 md:px-0">
            {filterOptions.map((opt) => (
              <button
                key={opt}
                aria-pressed={selectedFilter === opt}
                onClick={() => setSelectedFilter(opt)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-[13px] font-semibold transition-all border focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/30 ${
                  selectedFilter === opt
                    ? 'bg-orange-primary text-white border-orange-primary shadow-md'
                    : 'bg-white text-navy-60 border-border hover:border-navy-30 hover:bg-bg-subtle'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* BAGIAN 6 — TIMELINE SECTION */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
             {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-[170px] bg-white border border-border rounded-2xl p-5 flex flex-col justify-between">
                   <div className="flex justify-between mb-4">
                     <div className="w-24 h-4 bg-bg-subtle rounded"></div>
                     <div className="w-8 h-4 bg-bg-subtle rounded"></div>
                   </div>
                   <div className="flex justify-between items-end flex-1">
                     <div className="space-y-2">
                       <div className="w-40 h-6 bg-bg-subtle rounded"></div>
                       <div className="w-28 h-4 bg-bg-subtle rounded"></div>
                     </div>
                     <div className="w-16 h-12 bg-bg-subtle rounded"></div>
                   </div>
                </div>
             ))}
          </div>
        ) : groupedHistory.length > 0 ? (
          <div className="space-y-12">
            {groupedHistory.map((group) => (
              <div key={group.label}>
                <button
                  aria-expanded={expandedGroups[group.label]}
                  onClick={() => toggleGroup(group.label)}
                  className="w-full flex items-center gap-4 mb-6 group/btn focus:outline-none rounded-lg focus-visible:ring-2 focus-visible:ring-orange-500/30"
                >
                  <h3 className="text-sm font-bold text-navy-70 tracking-wide flex items-center gap-2 group-hover/btn:text-navy transition-colors">
                    {group.label} <span className="text-navy-40 font-medium">({group.items.length})</span>
                  </h3>
                  <div className="flex-1 h-px bg-border/60 group-hover/btn:bg-border transition-colors"></div>
                  <div className={`text-navy-40 group-hover/btn:text-navy transition-transform duration-200 ${expandedGroups[group.label] ? '' : '-rotate-90'}`}>
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                       <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>
                
                {expandedGroups[group.label] && (
                  <div className="animate-fade-in pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {group.items.slice(0, visibleLimits[group.label] || 4).map((item, idx) => (
                        <HistoryItemCard
                          key={`${item.id}-${idx}`}
                          item={item}
                          onView={() => handleView(item.id)}
                          onDelete={() => setDeleteConfirm(item.id)}
                        />
                      ))}
                    </div>
                    {group.items.length > (visibleLimits[group.label] || 4) && (
                      <div className="mt-8 flex justify-center">
                        <button
                          onClick={() => loadMore(group.label)}
                          className="px-6 py-2.5 bg-white border border-border rounded-full text-[13px] font-bold text-navy hover:bg-bg-subtle transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                        >
                          Lihat {Math.min(4, group.items.length - (visibleLimits[group.label] || 4))} Riwayat Lainnya
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center flex flex-col items-center justify-center animate-fade-in">
            <div className="w-16 h-16 bg-bg-subtle text-navy-40 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-navy mb-2 tracking-tight">Tidak Ada Riwayat yang Sesuai</h3>
            <p className="text-navy-60 text-[14px] mb-6">Coba gunakan kata kunci lain atau ubah filter yang digunakan.</p>
            <button aria-label="Reset pencarian" onClick={() => { setSearchQuery(''); setSelectedFilter('Semua') }} className="px-6 py-2.5 bg-white border border-border rounded-full text-[13px] font-bold text-navy hover:bg-bg-subtle transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
              Reset Filter
            </button>
          </div>
        )}

        {/* Modals for Confirmation */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm px-4">
            <div className="bg-white rounded-2xl border border-border p-6 max-w-sm w-full shadow-2xl animate-fade-in flex flex-col">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h4 className="text-lg font-bold text-navy mb-2">Hapus Riwayat?</h4>
              <p className="text-[14px] text-navy-60 mb-6 leading-relaxed">Riwayat yang dihapus tidak dapat dikembalikan.</p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-5 py-2.5 text-[14px] font-bold text-navy-70 border border-border rounded-xl hover:bg-bg-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-navy/20"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="px-5 py-2.5 text-[14px] font-bold text-white bg-red-500 rounded-xl hover:bg-red-600 shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-red-500/50"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}

        {clearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm px-4">
            <div className="bg-white rounded-2xl border border-border p-6 max-w-sm w-full shadow-2xl animate-fade-in flex flex-col">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h4 className="text-lg font-bold text-navy mb-2">Hapus Seluruh Riwayat?</h4>
              <p className="text-[14px] text-navy-60 mb-6 leading-relaxed">Seluruh hasil penilaian yang tersimpan pada browser ini akan dihapus secara permanen.</p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setClearConfirm(false)}
                  className="px-5 py-2.5 text-[14px] font-bold text-navy-70 border border-border rounded-xl hover:bg-bg-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-navy/20"
                >
                  Batal
                </button>
                <button
                  onClick={handleClear}
                  className="px-5 py-2.5 text-[14px] font-bold text-white bg-red-500 rounded-xl hover:bg-red-600 shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-red-500/50"
                >
                  Hapus Semua
                </button>
              </div>
            </div>
          </div>
        )}

      {/* BAGIAN 7 — FOOTER INFO */}
        <div className="mt-16 text-center pb-8">
          <p className="text-[13px] text-navy-40 font-medium bg-bg-subtle/50 inline-block px-4 py-2 rounded-full">
            Seluruh riwayat hanya disimpan pada browser ini dan tidak disinkronkan ke server.
          </p>
        </div>

        </div>
      </section>
    </div>
  )
}

export default LocalHistoryPage
