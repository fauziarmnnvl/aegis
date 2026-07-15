import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getHistory } from '../../services/localHistoryService'
import ResultPage from './ResultPage'
import type { HistoryItem } from '../../types'

const HistoryDetailPage = () => {
  const { id } = useParams<{ id: string }>()

  const item: HistoryItem | undefined = useMemo(() => {
    return getHistory().find((h) => h.id === id)
  }, [id])

  if (!item) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center px-4 relative">
        <div className="absolute top-0 left-0 right-0 h-[60vh] pointer-events-none opacity-[0.02]"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, #F43A09, transparent)' }} />
          
        <div className="text-center max-w-md w-full p-8 md:p-12 rounded-3xl border border-border bg-white shadow-sm relative z-10">
          <div className="w-24 h-24 mx-auto mb-8 relative">
            <div className="absolute inset-0 bg-red-50 rounded-full animate-pulse" />
            <svg className="absolute inset-0 w-full h-full text-red-500 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-display font-bold text-navy mb-4 tracking-tight">Hasil Tersimpan Tidak Ditemukan</h2>
          <p className="text-[15px] text-navy-60 leading-relaxed mb-10">
            Riwayat penilaian yang Anda cari mungkin telah dihapus atau tidak tersedia pada browser ini.
          </p>
          <Link
            to="/riwayat"
            className="inline-flex items-center justify-center h-14 px-8 bg-orange-primary hover:bg-orange-600 text-white font-bold rounded-full transition-all duration-300 transform hover:-translate-y-1 shadow-[0_8px_20px_rgba(249,115,22,0.2)] focus:outline-none focus:ring-2 focus:ring-orange-500/50 w-full"
          >
            Kembali ke Riwayat
          </Link>
        </div>
      </div>
    )
  }

  // Render ResultPage in history mode
  return <ResultPage historyModeItem={item} />
}

export default HistoryDetailPage
