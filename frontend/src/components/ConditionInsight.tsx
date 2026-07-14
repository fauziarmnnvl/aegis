import { useState } from 'react'
import type { Finding } from '../types'

interface ConditionInsightProps {
  insight: Finding
  defaultOpen?: boolean
}

const ConditionInsight = ({ insight, defaultOpen = false }: ConditionInsightProps) => {
  const [open, setOpen] = useState(defaultOpen)
  const isConcern = insight.explanation_role === 'PRIMARY_DRIVER' || insight.explanation_role === 'SECONDARY_DRIVER' || insight.explanation_role === 'PREPAREDNESS_GAP'

  return (
    <div
      className={`rounded-lg border cursor-pointer transition-all duration-200 ${
        isConcern
          ? 'border-orange-pale hover:border-orange-light'
          : 'border-green-pale hover:border-green-primary/30'
      }`}
      onClick={() => setOpen(!open)}
    >
      <div className="flex items-start justify-between p-4 gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                isConcern ? 'bg-orange-primary' : 'bg-green-primary'
              }`}
            />
            <span className="text-sm font-semibold text-navy line-clamp-2">
              {insight.title}
            </span>
          </div>
          <span
            className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
              insight.explanation_role === 'PRIMARY_DRIVER'
                ? 'bg-orange-pale text-orange-primary'
                : insight.explanation_role === 'PREPAREDNESS_GAP'
                  ? 'bg-orange-pale text-orange-primary'
                  : insight.explanation_role === 'PROTECTIVE_FACTOR'
                    ? 'bg-green-pale text-green-deep'
                    : 'bg-bg-subtle text-navy-70'
            }`}
          >
            {insight.explanation_role === 'PRIMARY_DRIVER' ? 'Pendorong Utama' : insight.explanation_role === 'SECONDARY_DRIVER' ? 'Pendorong Tambahan' : insight.explanation_role === 'PREPAREDNESS_GAP' ? 'Kelemahan Persiapan' : insight.explanation_role === 'PROTECTIVE_FACTOR' ? 'Faktor Pendukung' : 'Konteks'}
          </span>
        </div>
        <svg
          className={`w-4 h-4 text-navy-40 flex-shrink-0 mt-1 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
      {open && (
        <div className="px-4 pb-4 pt-0 border-t border-border/50 mt-0">
          {insight.source_answer && (
            <p className="text-xs text-navy-40 font-medium mb-1.5">
              Jawaban: {insight.source_answer}
            </p>
          )}
          <p className="text-sm text-navy-70 leading-relaxed">
            {insight.description}
          </p>
        </div>
      )}
    </div>
  )
}

export default ConditionInsight
