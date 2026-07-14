interface RecommendationItemProps {
  number: number
  action: string
}

const RecommendationItem = ({ number, action }: RecommendationItemProps) => {
  return (
    <div className="flex gap-4 p-4 rounded-lg bg-bg-card border border-border">
      <span className="w-7 h-7 rounded-full bg-orange-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
        {number}
      </span>
      <p className="text-sm text-navy-70 leading-relaxed">{action}</p>
    </div>
  )
}

export default RecommendationItem
