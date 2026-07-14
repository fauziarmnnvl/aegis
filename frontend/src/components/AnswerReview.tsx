import type { AnswerRecord } from '../context/AssessmentContext'

interface AnswerReviewProps {
  answers: AnswerRecord[]
  onEdit?: () => void
}

const AnswerReview = ({ answers, onEdit }: AnswerReviewProps) => {
  // Group by disaster type
  const grouped = new Map<number, AnswerRecord[]>()
  for (const a of answers) {
    const list = grouped.get(a.disasterTypeId) || []
    list.push(a)
    grouped.set(a.disasterTypeId, list)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-navy">Jawaban kamu</h3>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-xs text-orange-primary font-medium hover:underline"
          >
            Ubah jawaban
          </button>
        )}
      </div>
      {Array.from(grouped.entries()).map(([dtId, items]) => (
        <div key={dtId} className="space-y-3">
          {items.map((item) => (
            <div
              key={item.questionId}
              className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${
                  item.hvcCategory === 'BAHAYA'
                    ? 'bg-orange-primary'
                    : item.hvcCategory === 'KERENTANAN'
                      ? 'bg-risk-med'
                      : 'bg-green-primary'
                }`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-navy-70/60">{item.questionText}</p>
                <p className="text-sm text-navy font-medium mt-0.5">
                  {item.selectedText}
                </p>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default AnswerReview
