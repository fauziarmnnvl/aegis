import { useEffect, useState } from 'react'

interface RiskLandscapeProps {
  score: number
  category: string
  animated?: boolean
  compact?: boolean
}

const CATEGORIES = [
  { name: 'Rendah', min: 0, max: 25, color: 'bg-risk-low', activeColor: 'bg-risk-low' },
  { name: 'Sedang', min: 26, max: 50, color: 'bg-risk-med', activeColor: 'bg-risk-med' },
  { name: 'Tinggi', min: 51, max: 75, color: 'bg-risk-high', activeColor: 'bg-risk-high' },
  { name: 'Sangat Tinggi', min: 76, max: 100, color: 'bg-risk-vhigh', activeColor: 'bg-risk-vhigh' },
] as const

const RiskLandscape = ({ score, category, animated = true, compact = false }: RiskLandscapeProps) => {
  const [revealed, setRevealed] = useState(!animated)
  const [markerPos, setMarkerPos] = useState(0)

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setRevealed(true), 400)
      return () => clearTimeout(timer)
    }
  }, [animated])

  useEffect(() => {
    if (revealed) {
      const target = (score / 100) * 100
      const timer = setTimeout(() => setMarkerPos(target), 50)
      return () => clearTimeout(timer)
    }
  }, [revealed, score])

  const activeIdx = CATEGORIES.findIndex(
    (c) => score >= c.min && score <= c.max,
  )

  if (compact) {
    return (
      <div className="relative w-full">
        <div className="flex h-1.5 rounded-full overflow-hidden bg-bg-subtle">
          {CATEGORIES.map((c, i) => (
            <div
              key={c.name}
              className={`flex-1 transition-colors duration-500 ${
                i <= activeIdx ? c.activeColor : 'bg-bg-subtle'
              }`}
            />
          ))}
        </div>
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-navy border-2 border-white shadow-sm transition-all duration-1000 ease-out"
          style={{ left: `calc(${markerPos}% - 6px)` }}
        />
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="relative pt-8 pb-12">
        {/* Landscape track */}
        <div className="relative h-2 rounded-full overflow-hidden bg-bg-subtle">
          {CATEGORIES.map((c, i) => (
            <div
              key={c.name}
              className={`absolute inset-y-0 transition-colors duration-700 ${
                i <= activeIdx ? c.activeColor : ''
              }`}
              style={{
                left: `${(c.min / 100) * 100}%`,
                width: `${((c.max - c.min) / 100) * 100}%`,
              }}
            />
          ))}
        </div>

        {/* Category labels */}
        <div className="flex justify-between mt-3">
          {CATEGORIES.map((c) => (
            <span
              key={c.name}
              className={`text-xs font-medium transition-colors duration-500 ${
                c.name === category
                  ? 'text-navy font-semibold'
                  : 'text-navy-40'
              }`}
            >
              {c.name}
            </span>
          ))}
        </div>

        {/* Marker */}
        <div
          className="absolute top-8 transition-all duration-1000 ease-out"
          style={{ left: `calc(${markerPos}% - 20px)` }}
        >
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md transition-all duration-700 ${
                score <= 25
                  ? 'bg-risk-low'
                  : score <= 50
                    ? 'bg-risk-med'
                    : score <= 75
                      ? 'bg-risk-high'
                      : 'bg-risk-vhigh'
              } ${revealed ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
            >
              {score}
            </div>
            <div
              className={`w-0.5 h-4 transition-all duration-700 ${
                score <= 25
                  ? 'bg-risk-low'
                  : score <= 50
                    ? 'bg-risk-med'
                    : score <= 75
                      ? 'bg-risk-high'
                      : 'bg-risk-vhigh'
              } ${revealed ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
        </div>

        {/* Dots on the line */}
        {revealed &&
          CATEGORIES.map((c) => (
            <div
              key={c.name + '-dot'}
              className={`absolute top-[30px] w-1.5 h-1.5 rounded-full transition-all duration-700 ${
                c.name === category ? c.activeColor : 'bg-border'
              }`}
              style={{ left: `calc(${((c.min + c.max) / 2 / 100) * 100}% - 3px)` }}
            />
          ))}
      </div>
    </div>
  )
}

export default RiskLandscape
