import { useMemo, useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getHistory } from '../../services/localHistoryService'
import RiskLandscape from '../../components/RiskLandscape'
import RiskBadge from '../../components/RiskBadge'
import ConditionInsight from '../../components/ConditionInsight'
import InfluenceFactor from '../../components/InfluenceFactor'
import RecommendationItem from '../../components/RecommendationItem'
import AnswerReview from '../../components/AnswerReview'
import AegisField from '../../components/AegisField'
import { normalizeRiskCategory } from '../../types'
import type { HistoryItem, ResultIntelligence } from '../../types'

const ActSection = ({
  number, title, subtitle, children,
}: {
  number: string; title: string; subtitle?: string; children: React.ReactNode
}) => (
  <section className="py-12 md:py-16 border-b border-border/50 last:border-0">
    <div className="max-w-3xl mx-auto px-4">
      <p className="text-xs font-bold text-orange-primary tracking-[0.2em] uppercase mb-2">Babak {number}</p>
      <h2 className="text-h3 text-navy mb-1">{title}</h2>
      {subtitle && <p className="text-body text-navy-70 mb-8">{subtitle}</p>}
      <div className={!subtitle ? 'mt-8' : ''}>{children}</div>
    </div>
  </section>
)

const HistoryDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [expandedIdx, setExpandedIdx] = useState(0)

  const item: HistoryItem | undefined = useMemo(() => {
    return getHistory().find((h) => h.id === id)
  }, [id])

  useEffect(() => {
    if (!item) {
      navigate('/riwayat', { replace: true })
    }
  }, [item])

  if (!item) return null

  const currentResult: ResultIntelligence | undefined = item.results?.[expandedIdx]?.intelligence

  const handleSwitch = (idx: number) => {
    window.scrollTo(0, 0)
    setExpandedIdx(idx)
  }

  return (
    <div className="min-h-screen bg-bg-page">
      {/* Back link */}
      <div className="max-w-3xl mx-auto px-4 pt-6">
        <Link
          to="/riwayat"
          className="inline-flex items-center gap-1.5 text-xs text-navy-40 hover:text-navy-70 transition-colors"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Kembali ke riwayat
        </Link>
      </div>

      {/* Act I: Place */}
      <ActSection number="I" title="Tempat" subtitle="Lokasi penilaian">
        <div className="flex items-start gap-4 p-5 rounded-xl bg-bg-card border border-border">
          <svg className="w-6 h-6 text-orange-primary flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
          </svg>
          <div>
            <h3 className="text-lg font-semibold text-navy">{item.region_name}</h3>
            <p className="text-sm text-navy-70">{item.region_province}</p>
            <p className="text-xs text-navy-40 mt-1">
              {new Date(item.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {item.results.length > 1 && (
          <div className="flex gap-2 mt-6 overflow-x-auto pb-2">
            {item.results.map((r, idx) => (
              <button
                key={r.disaster_type_id}
                onClick={() => handleSwitch(idx)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                  idx === expandedIdx ? 'bg-orange-primary text-white border-orange-primary' : 'bg-bg-card text-navy-70 border-border hover:border-orange-light'
                }`}
              >
                {r.disaster_name}
              </button>
            ))}
          </div>
        )}

        {currentResult && (
          <div className="mt-6 relative h-40 rounded-xl overflow-hidden bg-bg-card border border-border">
            <AegisField state="resolved" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-semibold text-navy/60">{item.results[expandedIdx].disaster_name}</span>
            </div>
          </div>
        )}
      </ActSection>

      {/* Act II: Result */}
      {currentResult && (
        <ActSection number="II" title="Hasil" subtitle="Skor risiko berdasarkan jawaban yang diberikan">
          <div className="space-y-6">
            <div className="text-center">
              <span className="text-5xl font-bold text-navy">{currentResult.risk_score}</span>
              <span className="text-sm text-navy-40 ml-2">/ 100</span>
            </div>
            <RiskLandscape score={currentResult.risk_score} category={normalizeRiskCategory(currentResult.risk_level)} />
            <div className="flex justify-center">
              <RiskBadge category={normalizeRiskCategory(currentResult.risk_level)} size="md" />
            </div>
          </div>
        </ActSection>
      )}

      {/* Act III: Recognition */}
      {currentResult && (
        <ActSection number="III" title="Pengakuan" subtitle="Apa arti tingkat risiko ini">
          <div className="p-5 rounded-xl bg-bg-card border border-border">
            <p className="text-sm text-navy-70 leading-relaxed">
              {currentResult.summary.hero_narrative}
            </p>
          </div>
        </ActSection>
      )}

      {/* Act IV: Condition insights */}
      {currentResult && (
        <ActSection number="IV" title="Yang Perlu Diperhatikan" subtitle="Berdasarkan jawaban yang diberikan">
          <div className="space-y-6">
            {(currentResult.key_findings.filter(f => f.explanation_role === 'PRIMARY_DRIVER' || f.explanation_role === 'PREPAREDNESS_GAP' || f.explanation_role === 'SECONDARY_DRIVER').length > 0) && (
              <div>
                <h4 className="text-sm font-semibold text-navy mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-primary" />Faktor yang perlu diwaspadai
                </h4>
                <div className="space-y-2">
                  {currentResult.key_findings.filter(f => f.explanation_role === 'PRIMARY_DRIVER' || f.explanation_role === 'PREPAREDNESS_GAP' || f.explanation_role === 'SECONDARY_DRIVER').map((insight, i) => (
                    <ConditionInsight key={i} insight={insight} defaultOpen={i === 0} />
                  ))}
                </div>
              </div>
            )}
            {currentResult.protective_factors.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-navy mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-primary" />Faktor yang sudah membantu
                </h4>
                <div className="space-y-2">
                  {currentResult.protective_factors.map((insight, i) => (
                    <ConditionInsight key={i} insight={insight} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </ActSection>
      )}

      {/* Act V: Action */}
      {currentResult && (
        <ActSection number="V" title="Aksi" subtitle="Rekomendasi berdasarkan tingkat risiko">
          {currentResult.priority_mitigations.length > 0 ? (
            <div className="space-y-3">
              {currentResult.priority_mitigations.map((action, i) => (
                <RecommendationItem key={i} number={i + 1} action={action.first_step} />
              ))}
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-bg-card border border-border">
              <p className="text-sm text-navy-70 leading-relaxed">
                Tidak ada rekomendasi khusus.
              </p>
            </div>
          )}
        </ActSection>
      )}

      {/* Act VI: Control */}
      <ActSection number="VI" title="Kendali" subtitle="Apa yang bisa dilakukan">
        <div className="space-y-4">
          {item.answer_records && item.answer_records.length > 0 && (
            <AnswerReview
              answers={item.answer_records.map((a) => ({
                questionId: a.questionId,
                questionText: a.questionText,
                selectedValue: a.selectedValue,
                selectedText: a.selectedText,
                hvcCategory: a.hvcCategory,
                disasterTypeId: a.disasterTypeId,
              }))}
            />
          )}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Link to="/cek-risiko" className="flex-1 text-center py-3 bg-orange-primary text-white font-semibold rounded-lg hover:bg-orange-primary/90 transition-colors">
              Penilaian Baru
            </Link>
            <Link to="/riwayat" className="flex-1 text-center py-3 border border-border text-navy font-medium rounded-lg hover:bg-bg-subtle transition-colors">
              Kembali ke Riwayat
            </Link>
          </div>
        </div>
      </ActSection>
    </div>
  )
}

export default HistoryDetailPage
