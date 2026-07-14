import type { SimpleQuestion, QuestionOption } from '../../types'
import SimpleQuestionCard from '../SimpleQuestionCard'
import QuestionProgressBar from '../QuestionProgressBar'

interface QuestionStepProps {
  question: SimpleQuestion
  questionIndex: number
  totalQuestions: number
  selectedValue: number | null
  onSelect: (option: QuestionOption) => void
  onNext: () => void
  onBack: () => void
  isFirst: boolean
  isLast: boolean
  currentRiskName: string | null
  sharedRiskNames: string[]
}

const QuestionStep = ({
  question,
  questionIndex,
  totalQuestions,
  selectedValue,
  onSelect,
  onNext,
  onBack,
  isLast,
  currentRiskName,
  sharedRiskNames,
}: QuestionStepProps) => {
  const hasAnswer = selectedValue !== null
  const isShared = sharedRiskNames.length > 0

  return (
    <div className="min-h-[80vh] px-4 py-10 md:py-12 max-w-3xl mx-auto">
      <div className="mb-8">
        <p className="text-sm font-semibold text-orange-primary uppercase tracking-wide mb-2">
          Langkah 3 dari 3 - Penilaian
        </p>
        <p className="text-sm text-navy-60 mb-5">
          Jawablah sesuai kondisi yang paling mendekati keadaan sebenarnya. Aegis akan menggabungkan jawaban Anda dengan konteks wilayah.
        </p>
        <div className="mb-3">
          <QuestionProgressBar
            current={questionIndex}
            total={totalQuestions}
            contextLabel={`Pertanyaan ${questionIndex + 1} dari ${totalQuestions}`}
            hvcCategory={question.hvc_category}
          />
        </div>
      </div>

      {isShared ? (
        <div className="flex items-start gap-3 px-3 py-2.5 rounded-lg bg-bg-subtle border border-border mb-6">
          <svg className="w-4 h-4 text-orange-primary flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8 7h12M8 12h12M8 17h12M2 7h.01M2 12h.01M2 17h.01" />
          </svg>
          <div>
            <p className="text-xs font-semibold text-navy uppercase tracking-wider">
              Berlaku untuk {sharedRiskNames.length} risiko
            </p>
            <p className="text-xs text-navy-40">
              {sharedRiskNames.join(' · ')}
            </p>
          </div>
        </div>
      ) : currentRiskName && (
        <div className="flex items-center gap-2 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-primary" />
          <span className="text-xs font-semibold text-navy uppercase tracking-wider">
            {currentRiskName}
          </span>
        </div>
      )}

      <div key={question.id} className="animate-[questionIn_260ms_ease-out]">
        <SimpleQuestionCard
          question={question}
          selectedValue={selectedValue}
          onSelect={onSelect}
        />
      </div>

      <div className="flex items-center justify-between gap-3 mt-10">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-navy-70 border border-border rounded-lg hover:bg-bg-subtle transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Kembali
        </button>
        <button
          onClick={onNext}
          disabled={!hasAnswer}
          className="flex items-center gap-1.5 px-5 sm:px-6 py-3 text-sm font-semibold rounded-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-orange-primary text-white hover:bg-orange-primary/90"
        >
          {isLast ? 'Lihat Analisis Risiko' : 'Lanjut'}
          {!isLast && (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

export default QuestionStep
