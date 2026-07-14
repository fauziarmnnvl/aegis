import type { SimpleQuestion, QuestionOption } from '../types'
import { humanizeOption, humanizeQuestion } from '../utils/presenters'

interface SimpleQuestionCardProps {
  question: SimpleQuestion
  selectedValue: number | null
  onSelect: (option: QuestionOption) => void
}

const SimpleQuestionCard = ({ question, selectedValue, onSelect }: SimpleQuestionCardProps) => {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <p className="text-xl md:text-2xl font-semibold text-navy leading-snug mb-8">
        {humanizeQuestion(question)}
      </p>
      <div className="space-y-3" role="radiogroup">
        {question.options.map((option, idx) => {
          const isSelected = selectedValue === option.mapped_value
          return (
            <button
              key={option.id}
              onClick={() => onSelect(option)}
              role="radio"
              aria-checked={isSelected}
              className={`w-full text-left flex items-start gap-4 p-4 rounded-lg border transition-all duration-200 ${
                isSelected
                  ? 'border-orange-primary bg-orange-pale/40'
                  : 'border-border bg-bg-card hover:border-orange-light hover:bg-orange-pale/20 focus:border-orange-primary focus:ring-1 focus:ring-orange-primary/30'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0 transition-colors duration-200 ${
                  isSelected
                    ? 'bg-orange-primary text-white'
                    : 'bg-bg-subtle text-navy-40'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span
                className={`text-sm leading-relaxed pt-0.5 transition-colors duration-200 ${
                  isSelected ? 'text-orange-primary font-medium' : 'text-navy-70'
                }`}
              >
                {humanizeOption(question, option)}
              </span>
              {isSelected && (
                <svg
                  className="w-5 h-5 text-orange-primary flex-shrink-0 mt-0.5 ml-auto"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SimpleQuestionCard
