import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { exportPdf } from '../../services/assessmentService'
import { useAssessment } from '../../context/AssessmentContext'
import FooterBackground from '../FooterBackground'
import PublicFooter from '../PublicFooter'

interface NextStepProps {
  disasterName: string
  isHistoryMode?: boolean
}

export default function NextStep({ disasterName, isHistoryMode = false }: NextStepProps) {
  const { state, derivedAnswers } = useAssessment()
  const { results, expandedResultIndex, selectedRegion } = state
  const [isExporting, setIsExporting] = useState(false)

  const handleExportPdf = async () => {
    if (!results || !selectedRegion) return

    const currentDisasterResult = results.results[expandedResultIndex]
    if (!currentDisasterResult) return

    const payload = {
      region_name: selectedRegion.city_or_regency,
      province: selectedRegion.province,
      disaster_result: currentDisasterResult,
      answers: derivedAnswers.map(a => ({
        question_text: a.questionText,
        selected_text: a.selectedText
      }))
    }

    try {
      setIsExporting(true)
      const blob = await exportPdf(payload)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const dateStr = new Date().toISOString().split('T')[0]
      const filename = `aegis-hasil-analisis-${currentDisasterResult.disaster_name.toLowerCase().replace(/\s+/g, '-')}-${dateStr}.pdf`
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      toast.error('Gagal membuat laporan PDF. Silakan coba beberapa saat lagi.', {
        position: 'bottom-center'
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      <section className="bg-navy text-white relative overflow-hidden">
        {/* Background animasi dari Landing Page Footer */}
        <FooterBackground />

        <div className="relative z-10 pt-24 pb-16 md:pt-32 md:pb-24 max-w-3xl mx-auto px-4 md:px-6 text-center animate-fade-in">
          
          <h2 className="text-[11px] font-bold text-white/40 tracking-[0.2em] uppercase mb-4">
            {isHistoryMode ? 'ARSIP PENILAIAN' : 'LANGKAH SELANJUTNYA'}
          </h2>
          <p className="text-3xl md:text-4xl font-display font-bold mb-6 tracking-tight text-white/90">
            {isHistoryMode 
              ? 'Laporan ini berasal dari riwayat penilaian Anda' 
              : 'Apa yang ingin Anda lakukan selanjutnya?'}
          </p>
          <p className="text-[15px] text-white/60 font-medium max-w-lg mx-auto mb-12 leading-relaxed">
            {isHistoryMode 
              ? 'Hasil analisis ini tersimpan sebagai bagian dari riwayat penilaian. Anda dapat mengunduh kembali laporan ini sebagai referensi, melakukan penilaian baru apabila kondisi wilayah berubah, atau kembali melihat seluruh riwayat penilaian.' 
              : 'Pengecekan risiko telah selesai. Anda dapat menyimpan hasil analisis atau melakukan cek risiko untuk jenis bencana lainnya.'}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
            
            {/* BUTTON PRIMARY: Unduh Hasil Analisis */}
            <button
              onClick={handleExportPdf}
              disabled={isExporting}
              className={`group flex items-center justify-center gap-3 w-full sm:w-auto h-14 px-8 bg-orange-primary hover:bg-orange-500 text-white rounded-full font-bold text-[14px] transition-all duration-250 shadow-[0_8px_20px_rgba(249,115,22,0.2)] hover:shadow-[0_12px_24px_rgba(249,115,22,0.3)] focus:outline-none focus:ring-2 focus:ring-orange-500/50 ${isExporting ? 'opacity-75 cursor-wait' : 'transform hover:-translate-y-1'}`}
            >
              {isExporting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5 transition-transform duration-250 group-hover:-translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
              )}
              <span>{isExporting ? 'Menyiapkan PDF...' : 'Unduh Hasil Analisis PDF'}</span>
            </button>

            {/* BUTTON SECONDARY & TERTIARY */}
            {isHistoryMode ? (
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-3 w-full sm:w-auto">
                <Link
                  to="/cek-risiko"
                  className="group flex items-center justify-center gap-3 w-full sm:w-auto h-14 px-8 bg-transparent hover:bg-white/[0.04] border border-white/20 hover:border-orange-500 text-white rounded-full font-bold text-[14px] transition-all duration-250 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-white/20"
                >
                  <svg className="w-5 h-5 text-white/70 group-hover:text-white transition-all duration-250 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M12 8v4" />
                    <path d="M12 16h.01" />
                  </svg>
                  <span>Penilaian Baru</span>
                </Link>
                <Link
                  to="/riwayat"
                  className="group flex items-center justify-center gap-3 w-full sm:w-auto h-14 px-7 bg-transparent hover:bg-white/[0.04] border border-white/10 hover:border-white/30 text-white/80 hover:text-white rounded-full font-bold text-[14px] transition-all duration-250 transform hover:-translate-y-1 focus:outline-none"
                >
                  <svg className="w-4 h-4 text-white/60 group-hover:text-white transition-all duration-250 group-hover:-translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  <span>Kembali ke Riwayat</span>
                </Link>
              </div>
            ) : (
              <Link
                to="/cek-risiko"
                className="group flex items-center justify-center gap-3 w-full sm:w-auto h-14 px-8 bg-transparent hover:bg-white/[0.04] border border-white/20 hover:border-orange-500 text-white rounded-full font-bold text-[14px] transition-all duration-250 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-white/20"
              >
                <svg className="w-5 h-5 text-white/70 group-hover:text-white transition-all duration-250 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
                <span>Cek Risiko Bencana Lain</span>
              </Link>
            )}

          </div>
        </div>

        <div className="relative z-10">
          <PublicFooter integrated />
        </div>
      </section>
    </>
  )
}
