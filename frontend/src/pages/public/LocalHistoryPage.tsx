import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory, deleteHistoryItem, clearHistory } from '../../services/localHistoryService'
import RiskBadge from '../../components/RiskBadge'
import type { HistoryItem, RiskCategoryName } from '../../types'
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
  const dateStr = new Date(item.date).toLocaleDateString('id-ID', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
  const topCategory = item.results.reduce<RiskCategoryName | null>((worst, r) => {
    const order: RiskCategoryName[] = ['Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi']
    const cat = normalizeRiskCategory(r.risk_category)
    if (!worst) return cat
    return order.indexOf(cat) > order.indexOf(worst) ? cat : worst
  }, null)

  const strokeColor = topCategory ? RISK_COLORS[topCategory] : '#999'

  return (
    <button
      onClick={onView}
      className="w-full text-left group"
    >
      <div className="rounded-xl border border-border bg-bg-card overflow-hidden transition-all duration-200 hover:border-orange-light hover:shadow-sm">
        {/* Compact Aegis Field snapshot */}
        <div className="h-20 relative overflow-hidden bg-bg-subtle">
          <svg
            className="w-full h-full"
            viewBox="0 0 400 80"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="listFieldGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.08" />
                <stop offset="50%" stopColor={strokeColor} stopOpacity="0.04" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.06" />
              </linearGradient>
            </defs>
            <rect width="400" height="80" fill="url(#listFieldGrad)" />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M 0 ${40 + Math.sin(i * 2) * 15 + Math.sin(i * 3 + 2) * 8}
                    Q 100 ${40 + Math.sin(i * 2 + 1) * 15 + Math.sin(i * 3 + 3) * 8}
                    200 ${40 + Math.sin(i * 2 + 2) * 15 + Math.sin(i * 3 + 4) * 8}
                    T 400 ${40 + Math.sin(i * 2 + 4) * 15 + Math.sin(i * 3 + 6) * 8}`}
                fill="none"
                stroke={strokeColor}
                strokeWidth={0.6}
                opacity={0.2 + i * 0.05}
              />
            ))}
          </svg>
          <div className="absolute bottom-2 right-3 flex gap-1">
            {item.results.map((r) => (
              <div
                key={r.disaster_type_id}
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: RISK_COLORS[normalizeRiskCategory(r.risk_category)] || '#999' }}
              />
            ))}
          </div>
        </div>
        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-navy truncate">
                {item.region_name}
              </h3>
              <p className="text-xs text-navy-40 mt-0.5">{item.region_province}</p>
            </div>
            <span className="text-[10px] text-navy-40 whitespace-nowrap mt-0.5">{dateStr}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {item.results.map((r) => (
              <RiskBadge key={r.disaster_type_id} category={normalizeRiskCategory(r.risk_category)} size="sm" />
            ))}
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/40">
            <div className="flex -space-x-1">
              {item.results.slice(0, 5).map((r) => (
                <span
                  key={r.disaster_type_id}
                  className="text-[10px] font-medium text-navy-70 bg-bg-subtle px-1.5 py-0.5 rounded-full border border-border"
                >
                  {r.disaster_name.substring(0, 8)}
                </span>
              ))}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              className="text-[10px] text-navy-30 hover:text-orange-primary transition-colors px-2 py-1"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </button>
  )
}

const LocalHistoryPage = () => {
  const navigate = useNavigate()
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory())
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [clearConfirm, setClearConfirm] = useState(false)

  const handleView = (id: string) => {
    navigate(`/riwayat/${id}`)
  }

  const handleDelete = (id: string) => {
    deleteHistoryItem(id)
    setHistory(getHistory())
    setDeleteConfirm(null)
  }

  const handleClear = () => {
    clearHistory()
    setHistory([])
    setClearConfirm(false)
  }

  if (history.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <svg className="w-10 h-10 text-navy-20 mx-auto mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <h2 className="text-lg font-semibold text-navy mb-2">Belum ada riwayat</h2>
          <p className="text-sm text-navy-70 leading-relaxed">
            Hasil penilaian risiko akan tersimpan di sini setelah kamu melakukan pengecekan.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-12 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-h2 text-navy">Riwayat</h1>
          <p className="text-body text-navy-70 mt-1">
            {history.length} penilaian tersimpan
          </p>
        </div>
        <button
          onClick={() => setClearConfirm(true)}
          className="text-xs text-navy-40 hover:text-orange-primary transition-colors px-3 py-2"
        >
          Hapus semua
        </button>
      </div>

      <div className="space-y-4">
        {history.map((item) => (
          <HistoryItemCard
            key={item.id}
            item={item}
            onView={() => handleView(item.id)}
            onDelete={() => setDeleteConfirm(item.id)}
          />
        ))}
      </div>

      {/* Delete single confirm modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="bg-bg-card rounded-xl border border-border p-6 max-w-sm w-full shadow-lg">
            <p className="text-sm text-navy mb-4">Hapus penilaian ini dari riwayat?</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm text-navy-70 border border-border rounded-lg hover:bg-bg-subtle"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 text-sm text-white bg-orange-primary rounded-lg hover:opacity-90"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear all confirm modal */}
      {clearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="bg-bg-card rounded-xl border border-border p-6 max-w-sm w-full shadow-lg">
            <p className="text-sm text-navy mb-4">Hapus semua riwayat penilaian? Tindakan ini tidak bisa dibatalkan.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setClearConfirm(false)}
                className="px-4 py-2 text-sm text-navy-70 border border-border rounded-lg hover:bg-bg-subtle"
              >
                Batal
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-2 text-sm text-white bg-orange-primary rounded-lg hover:opacity-90"
              >
                Hapus semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LocalHistoryPage
