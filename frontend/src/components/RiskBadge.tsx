import type { RiskCategoryName } from '../types'

interface RiskBadgeProps {
  category: RiskCategoryName
  size?: 'sm' | 'md' | 'lg'
}

const riskConfig: Record<RiskCategoryName, { bg: string; text: string; dot: string }> = {
  'Rendah': { bg: 'bg-risk-low-bg', text: 'text-green-deep', dot: 'bg-risk-low' },
  'Sedang': { bg: 'bg-risk-med-bg', text: 'text-[#8B5A00]', dot: 'bg-risk-med' },
  'Tinggi': { bg: 'bg-risk-high-bg', text: 'text-[#8B1A00]', dot: 'bg-risk-high' },
  'Sangat Tinggi': { bg: 'bg-risk-vhigh-bg', text: 'text-risk-vhigh', dot: 'bg-risk-vhigh' },
}

const RiskBadge = ({ category, size = 'md' }: RiskBadgeProps) => {
  const config = riskConfig[category]
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : size === 'lg' ? 'text-base px-4 py-1.5' : 'text-sm px-3 py-1'

  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${config.bg} ${config.text} ${sizeClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {category}
    </span>
  )
}

export default RiskBadge
