interface QuestionProgressBarProps {
  current: number
  total: number
  contextLabel: string
  hvcCategory?: string
}

const hvcLabels: Record<string, string> = {
  BAHAYA: 'Kondisi lingkungan',
  KERENTANAN: 'Kondisi sekitar',
  KAPASITAS: 'Kesiapan',
  HAZARD: 'Kondisi bahaya',
  VULNERABILITY: 'Kerentanan sekitar',
  CAPACITY: 'Kesiapsiagaan',
}

const QuestionProgressBar = ({ current, total, contextLabel, hvcCategory }: QuestionProgressBarProps) => {
  const pct = total > 0 ? ((current + 1) / total) * 100 : 0
  const remaining = Math.max(total - current - 1, 0)
  const estimate = remaining === 0
    ? 'Tahap akhir penilaian'
    : remaining <= 2
      ? 'Hampir selesai'
      : remaining <= 5
        ? 'Sekitar 1 menit lagi'
        : 'Jawab sesuai kondisi yang paling mendekati'

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <span className="text-xs font-medium text-navy-70">{contextLabel}</span>
          <span className="text-xs text-navy-40">{estimate}</span>
        </div>
        {hvcCategory && (
          <span className="text-xs text-navy-40">
            {hvcLabels[hvcCategory] || hvcCategory}
          </span>
        )}
      </div>
      <div className="w-full h-1 bg-bg-subtle rounded-full overflow-hidden">
        <div
          className="h-full bg-orange-primary rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default QuestionProgressBar
