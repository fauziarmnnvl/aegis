interface SourceCreditProps {
  source: string | null
  updated?: string | null
}

const SourceCredit = ({ source, updated }: SourceCreditProps) => {
  if (!source) return null
  return (
    <div className="text-xs text-navy-40 leading-relaxed">
      <span className="font-medium">Sumber: </span>
      {source}
      {updated && <span> (diperbarui {updated})</span>}
    </div>
  )
}

export default SourceCredit
