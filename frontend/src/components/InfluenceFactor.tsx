interface InfluenceFactorProps {
  rank: number
  label: string
  influence: string
}

const influenceColors: Record<string, string> = {
  'Pengaruh kuat': 'text-orange-primary bg-orange-pale',
  'Perlu diperhatikan': 'text-[#8B5A00] bg-risk-med-bg',
  'Cukup berpengaruh': 'text-navy-70 bg-bg-subtle',
  Membantu: 'text-green-deep bg-green-pale',
  'Membantu mengurangi risiko': 'text-green-deep bg-green-pale',
}

const InfluenceFactor = ({ rank, label, influence }: InfluenceFactorProps) => {
  return (
    <div className="flex items-start gap-4 py-3 border-b border-border/40 last:border-0">
      <span className="text-lg font-bold text-navy-40 w-6 flex-shrink-0">
        {rank.toString().padStart(2, '0')}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-navy leading-snug">{label}</p>
      </div>
      <span
        className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${
          influenceColors[influence] || 'text-navy-70 bg-bg-subtle'
        }`}
      >
        {influence}
      </span>
    </div>
  )
}

export default InfluenceFactor
