import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAssessment } from '../../context/AssessmentContext'
import ResultHero from '../../components/result/ResultHero'
import ExecutiveSummary from '../../components/result/ExecutiveSummary'
import RegionalContext from '../../components/result/RegionalContext'
import KeyConcerns from '../../components/result/KeyConcerns'
import PriorityActions from '../../components/result/PriorityActions'
import ProtectiveFactors from '../../components/result/ProtectiveFactors'
import ResultDetails from '../../components/result/ResultDetails'
import NextStep from '../../components/result/NextStep'
import AnalysisLoader from '../../components/result/AnalysisLoader'
import { saveToHistory } from '../../services/localHistoryService'
import { formatProvinceName, formatRegionName } from '../../utils/presenters'
import { normalizeRiskCategory } from '../../types'
import type { HistoryItem } from '../../types'

interface ResultPageProps {
  historyModeItem?: HistoryItem;
}

const ResultPage = ({ historyModeItem }: ResultPageProps) => {
  const navigate = useNavigate()
  const { state, dispatch, derivedAnswers: contextDerivedAnswers } = useAssessment()
  
  const isHistoryMode = !!historyModeItem

  const results = isHistoryMode ? {
    assessment_id: historyModeItem!.assessment_id,
    results: historyModeItem!.results
  } : state.results

  const selectedRegion = isHistoryMode ? {
    code: historyModeItem!.region_code,
    province: historyModeItem!.region_province,
    city_or_regency: historyModeItem!.region_name
  } : state.selectedRegion

  const derivedAnswers = isHistoryMode ? historyModeItem!.answer_records : contextDerivedAnswers

  const [localExpandedIndex, setLocalExpandedIndex] = useState(0)
  const expandedResultIndex = isHistoryMode ? localExpandedIndex : state.expandedResultIndex

  const [showLoader, setShowLoader] = useState(true)

  useEffect(() => {
    if (isHistoryMode) return;
    if (!results && !state.loading) {
      navigate('/cek-risiko', { replace: true })
    }
  }, [results, state.loading, navigate, isHistoryMode])

  useEffect(() => {
    if (isHistoryMode) return;
    if (results && selectedRegion) {
      const cleanResults = results.results.map((r) => ({
        ...r,
      }))
      saveToHistory({
        id: results.assessment_id,
        date: new Date().toISOString(),
        region_code: selectedRegion.code,
        region_name: formatRegionName(selectedRegion as any),
        region_province: formatProvinceName(selectedRegion.province),
        disaster_types: state.selectedRisk ? [state.selectedRisk.id] : [],
        results: cleanResults,
        assessment_id: results.assessment_id,
        answer_records: derivedAnswers.map((a) => ({
          questionId: a.questionId,
          questionText: a.questionText,
          selectedValue: a.selectedValue,
          selectedText: a.selectedText,
          hvcCategory: a.hvcCategory,
          disasterTypeId: a.disasterTypeId,
        })),
      })
    }
  }, [results, isHistoryMode, selectedRegion, derivedAnswers, state.selectedRisk])

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false)
  }, [])

  if (!results || !selectedRegion) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <p className="text-navy-70">Memuat hasil...</p>
      </div>
    )
  }

  const currentResult = results.results[expandedResultIndex]?.intelligence
  const currentDisasterResult = results.results[expandedResultIndex]
  // Normalize risk_level from backend (RENDAH/SANGAT_TINGGI) to display name (Rendah/Sangat Tinggi)
  const normalizedCategory = currentResult ? normalizeRiskCategory(currentResult.risk_level) : undefined

  const handleSwitchResult = (idx: number) => {
    window.scrollTo(0, 0)
    setShowLoader(true)
    if (isHistoryMode) {
      setLocalExpandedIndex(idx)
    } else {
      dispatch({ type: 'EXPAND_RESULT', payload: idx })
    }
  }

  return (
    <div className="min-h-screen bg-bg-base">
      {/* Analysis Loader */}
      {showLoader && <AnalysisLoader onComplete={handleLoaderComplete} />}

      {/* Sticky Tabs — only when multiple disasters */}
      {results.results.length > 1 && (
        <div className="border-b border-border/50 bg-bg-base/80 backdrop-blur-sm sticky top-[56px] z-30">
          <div className="max-w-6xl mx-auto px-4 py-3 overflow-x-auto">
            <div className="flex gap-2">
              {results.results.map((r, idx) => (
                <button
                  key={r.disaster_type_id}
                  onClick={() => handleSwitchResult(idx)}
                  className={`flex-shrink-0 px-5 py-2 rounded-lg text-sm font-bold transition-all ${
                    idx === expandedResultIndex
                      ? 'bg-navy text-white shadow-md'
                      : 'bg-white text-navy-70 border border-border hover:border-navy hover:text-navy'
                  }`}
                >
                  Risiko {r.disaster_name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {currentResult && currentDisasterResult && (
        <article className="pb-0">

          {/* 1. HERO */}
          <ResultHero
            disasterName={currentDisasterResult.disaster_name}
            score={currentResult.risk_score}
            category={normalizedCategory!}
            region={selectedRegion as any}
            narrative={currentResult.summary.hero_narrative}
            keyFindings={currentResult.key_findings}
            riskCategoryDetail={currentDisasterResult.risk_category_detail}
            historyDate={historyModeItem?.date}
          />

          {/* 2. EXECUTIVE SUMMARY */}
          <ExecutiveSummary
            riskCategory={normalizedCategory!}
            disasterName={currentDisasterResult.disaster_name}
            protectiveFactors={currentResult.protective_factors}
            keyFindings={currentResult.key_findings}
            regionalContext={currentResult.regional_context}
          />

          {/* 3. REGIONAL INTELLIGENCE */}
          <RegionalContext context={currentResult.regional_context} />

          {/* 4. PRIORITAS PERBAIKAN (Key Concerns) */}
          <KeyConcerns
            primaryDrivers={currentResult.key_findings.filter(f => f.explanation_role === 'PRIMARY_DRIVER')}
            preparednessGaps={currentResult.key_findings.filter(f => f.explanation_role === 'PREPAREDNESS_GAP')}
            secondaryDrivers={currentResult.key_findings.filter(f => f.explanation_role === 'SECONDARY_DRIVER')}
          />

          {/* 5. ACTION PLAN (Strategi Mitigasi) */}
          <PriorityActions
            actions={currentResult.priority_mitigations}
            disasterName={currentDisasterResult.disaster_name}
          />

          {/* 7. MODAL KESIAPAN (Protective Factors) */}
          <ProtectiveFactors factors={currentResult.protective_factors} />

          {/* 8. DETAIL ASSESSMENT */}
          <ResultDetails
            answers={derivedAnswers as any}
            disasterName={currentDisasterResult.disaster_name}
          />

          {/* 9. NEXT STEP */}
          <NextStep disasterName={currentDisasterResult.disaster_name} isHistoryMode={isHistoryMode} />

        </article>
      )}

      {!currentResult && (
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <p className="text-navy-70">Hasil tidak tersedia.</p>
        </div>
      )}
    </div>
  )
}

export default ResultPage
