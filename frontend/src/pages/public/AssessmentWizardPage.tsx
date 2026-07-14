import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAssessment, type AnswerRecord } from '../../context/AssessmentContext'
import RegionSelectionStep from '../../components/assessment/RegionSelectionStep'
import RiskSelectionStep from '../../components/assessment/RiskSelectionStep'
import QuestionStep from '../../components/assessment/QuestionStep'
import AssessmentProcessingStep from '../../components/assessment/AssessmentProcessingStep'
import type { SimpleQuestion } from '../../types'
import { fetchQuestions } from '../../services/knowledgeService'
import { humanizeOption, humanizeQuestion } from '../../utils/presenters'

function getSharedRiskNames(
  question: SimpleQuestion,
  selectedRisks: { id: number; name: string }[],
  questionsByRisk: Map<number, SimpleQuestion[]>,
): string[] {
  return selectedRisks
    .filter((risk) => {
      const riskQuestions = questionsByRisk.get(risk.id) || []
      return riskQuestions.some((q) => q.id === question.id)
    })
    .map((risk) => risk.name)
}

const AssessmentWizardPage = () => {
  const navigate = useNavigate()
  const { state, dispatch, initApp, submitAssessment } = useAssessment()
  const [searchQuery, setSearchQuery] = useState('')
  const [regionError, setRegionError] = useState('')
  const [processingStatus, setProcessingStatus] = useState<'loading' | 'slow' | 'error'>('loading')
  const submittingRef = useRef(false)

  useEffect(() => {
    if (state.step === 'result') {
      dispatch({ type: 'RESET' })
    }
    if (state.disasterTypes.length === 0) {
      initApp()
    }
  }, [])

  // Navigate immediately when results are ready
  useEffect(() => {
    if (state.step === 'result') {
      navigate('/hasil', { replace: true })
    }
  }, [state.step, navigate])

  // Slow connection timeout — 8s
  useEffect(() => {
    if (state.step !== 'processing' || processingStatus !== 'loading') return
    const timer = setTimeout(() => {
      setProcessingStatus('slow')
    }, 8000)
    return () => clearTimeout(timer)
  }, [state.step, processingStatus])

  // Detect processing errors
  useEffect(() => {
    if (state.step === 'processing' && state.error) {
      setProcessingStatus('error')
      submittingRef.current = false
    }
  }, [state.step, state.error])

  const handleRetryProcessing = () => {
    if (submittingRef.current) return
    submittingRef.current = true
    setProcessingStatus('loading')
    dispatch({ type: 'SET_ERROR', payload: null })
    submitAssessment()
  }

  const handleBackToRisks = () => {
    dispatch({ type: 'BACK_TO_RISKS' })
  }

  // ─── Region Step ───────────────────────────────────────
  const handleRegionSelect = (code: string) => {
    const region = state.regions.find((r) => r.code === code)
    if (region) {
      dispatch({ type: 'SELECT_REGION', payload: region })
    }
  }

  const handleRegionConfirm = async () => {
    if (!state.selectedRegion) {
      setRegionError('Pilih wilayah terlebih dahulu')
      return
    }
    try {
      const questions = await fetchQuestions()
      const shared: SimpleQuestion[] = []
      const specific = new Map<number, SimpleQuestion[]>()
      for (const q of questions) {
        if (q.shared_across_disasters) {
          shared.push(q)
        } else if (q.disaster_type_id) {
          const list = specific.get(q.disaster_type_id) || []
          list.push(q)
          specific.set(q.disaster_type_id, list)
        }
      }
      for (const [, qs] of specific) {
        for (const sq of shared) {
          if (!qs.find((x) => x.id === sq.id)) {
            qs.push(sq)
          }
        }
      }
      const payload = Array.from(specific.entries()).map(([riskId, qs]) => ({
        riskId,
        questions: qs,
      }))
      dispatch({ type: 'SET_QUESTIONS', payload })
      dispatch({ type: 'CONFIRM_REGION' })
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message })
    }
  }

  // ─── Risks Step ────────────────────────────────────────
  const toggleRisk = (dt: { id: number; code: string; name: string }) => {
    const selected = state.selectedRisks
    const exists = selected.find((r) => r.id === dt.id)
    if (exists) {
      dispatch({
        type: 'SELECT_RISKS',
        payload: selected.filter((r) => r.id !== dt.id),
      })
    } else {
      dispatch({ type: 'SELECT_RISKS', payload: [...selected, dt] })
    }
  }

  const handleRisksConfirm = () => {
    if (state.selectedRisks.length === 0) return
    dispatch({ type: 'GENERATE_QUEUE' })
  }

  const handleReset = () => {
    dispatch({ type: 'SELECT_RISKS', payload: [] })
  }

  // ─── Questions Step ────────────────────────────────────
  const currentQuestion = state.questionQueue[state.currentQuestionIndex] ?? null
  const isFirstQuestion = state.currentQuestionIndex === 0
  const isLastQuestion = state.currentQuestionIndex >= state.questionQueue.length - 1

  const handleAnswer = (option: { id: number; text: string; mapped_value: number }) => {
    if (!currentQuestion) return
    const record: AnswerRecord = {
      questionId: currentQuestion.id,
      questionText: humanizeQuestion(currentQuestion),
      selectedValue: option.mapped_value,
      selectedText: humanizeOption(currentQuestion, option),
      hvcCategory: currentQuestion.hvc_category,
      disasterTypeId: currentQuestion.disaster_type_id,
    }
    dispatch({ type: 'ANSWER_QUESTION', payload: record })
  }

  const handleNext = () => {
    if (isLastQuestion) {
      submitAssessment()
    } else {
      dispatch({ type: 'NEXT_QUESTION' })
    }
  }

  const handleBack = () => {
    if (isFirstQuestion) {
      dispatch({ type: 'BACK_TO_RISKS' })
    } else {
      dispatch({ type: 'PREV_QUESTION' })
    }
  }

  // ─── Error State (API or initialization failure) ──────
  if (state.error && state.step === 'select-region' && state.regions.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <svg className="w-10 h-10 text-navy-20 mx-auto mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <p className="text-sm text-navy-70 mb-4">Gagal memuat data penilaian.</p>
          <button
            onClick={initApp}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-orange-primary rounded-lg hover:bg-orange-primary/90 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    )
  }

  // ─── Processing / Result transition Step ──────────────
  if (state.step === 'processing' || state.step === 'result') {
    return (
      <AssessmentProcessingStep
        status={processingStatus}
        errorMessage={state.error}
        onRetry={handleRetryProcessing}
        onBack={handleBackToRisks}
      />
    )
  }

  // ─── Question Step ─────────────────────────────────────
  if (state.step === 'questions' && currentQuestion) {
    const currentAnswer = state.answerMap[currentQuestion.id]
    const isShared = currentQuestion.shared_across_disasters
    const sharedRiskNames = isShared
      ? getSharedRiskNames(currentQuestion, state.selectedRisks, state.questionsByRisk)
      : []
    const singleRisk = !isShared
      ? state.selectedRisks.find((r) => r.id === currentQuestion.disaster_type_id)
      : null

    return (
      <QuestionStep
        question={currentQuestion}
        questionIndex={state.currentQuestionIndex}
        totalQuestions={state.questionQueue.length}
        selectedValue={currentAnswer?.selectedValue ?? null}
        onSelect={handleAnswer}
        onNext={handleNext}
        onBack={handleBack}
        isFirst={isFirstQuestion}
        isLast={isLastQuestion}
        currentRiskName={singleRisk?.name ?? null}
        sharedRiskNames={sharedRiskNames}
      />
    )
  }

  // ─── Region Selection Step ────────────────────────────
  if (state.step === 'select-region') {
    return (
      <RegionSelectionStep
        regions={state.regions}
        selectedRegion={state.selectedRegion}
        searchQuery={searchQuery}
        regionError={regionError}
        loading={state.loading}
        onSearchChange={setSearchQuery}
        onSelectRegion={handleRegionSelect}
        onContinue={handleRegionConfirm}
      />
    )
  }

  // ─── Risk Selection Step ─────────────────────────────
  if (state.step === 'select-risks') {
    return (
      <RiskSelectionStep
        disasterTypes={state.disasterTypes}
        selectedRisks={state.selectedRisks}
        questionsByRisk={state.questionsByRisk}
        onToggleRisk={toggleRisk}
        onSetRisks={(risks) => dispatch({ type: 'SELECT_RISKS', payload: risks })}
        onContinue={handleRisksConfirm}
        onReset={handleReset}
      />
    )
  }

  // ─── Fallback (should not reach after valid initialization) ─
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p className="text-sm text-navy-70 mb-4">Memuat halaman penilaian...</p>
        {state.loading && (
          <div className="w-8 h-8 border-2 border-orange-primary border-t-transparent rounded-full animate-spin mx-auto" />
        )}
        {!state.loading && (
          <button
            onClick={() => dispatch({ type: 'RESET' })}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-orange-primary rounded-lg hover:bg-orange-primary/90 transition-colors"
          >
            Mulai Ulang
          </button>
        )}
      </div>
    </div>
  )
}

export default AssessmentWizardPage
