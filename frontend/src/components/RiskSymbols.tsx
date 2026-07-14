interface RiskSymbolProps {
  active?: boolean
  size?: number
}

/* ─── GEMPA — Ground crack with visible fault displacement ── */
export const GempaSymbol = ({ active, size = 48 }: RiskSymbolProps) => {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className="transition-all duration-500">
      {/* Intact upper ground */}
      <line x1="6" y1="16" x2="24" y2="16" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
      {/* Fault crack — jagged line through the surface */}
      <path d="M 22 16 L 24 10 L 23 22 L 26 16 L 25 28 L 28 22" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      {/* Displaced lower ground — offset at the fault */}
      <line x1="6" y1="30" x2="24" y2="30" stroke="currentColor" strokeWidth="1.4" opacity="0.85" />
      <line x1="26" y1="24" x2="42" y2="24" stroke="currentColor" strokeWidth="1.4" opacity="0.85" />
      {/* Lower reference layer — also offset */}
      <line x1="6" y1="38" x2="24" y2="38" stroke="currentColor" strokeWidth="0.7" opacity="0.3" />
      <line x1="26" y1="32" x2="42" y2="32" stroke="currentColor" strokeWidth="0.7" opacity="0.3" />
      {/* Seismic waves radiating from fault */}
      <path d="M 12 8 Q 15 4 18 8" stroke="currentColor" strokeWidth="0.55" opacity="0.25" fill="none" />
      <path d="M 28 6 Q 31 2 34 6" stroke="currentColor" strokeWidth="0.55" opacity="0.25" fill="none" />
      {/* Active: crack glow + subtle shake */}
      {active && (
        <g>
          <path d="M 22 16 L 24 10 L 23 22 L 26 16 L 25 28 L 28 22" stroke="#F43A09" strokeWidth="1.1" opacity="0.5" />
          <circle cx="24" cy="16" r="2" fill="#F43A09" opacity="0.3" />
          <line x1="6" y1="30" x2="24" y2="30" stroke="#F43A09" strokeWidth="0.3" opacity="0.12"
            className="animate-float" style={{ animationDuration: '1.5s' }} />
        </g>
      )}
    </svg>
  )
}

/* ─── BANJIR — Water rising against a simple building ─────── */
export const BanjirSymbol = ({ active, size = 48 }: RiskSymbolProps) => {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className="transition-all duration-500">
      {/* Ground line */}
      <line x1="4" y1="40" x2="44" y2="40" stroke="currentColor" strokeWidth="0.7" opacity="0.25" />
      {/* Simple building (wall + roof) */}
      <line x1="30" y1="14" x2="30" y2="40" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="24" y1="18" x2="36" y2="18" stroke="currentColor" strokeWidth="0.7" opacity="0.35" />
      <path d="M 24 18 L 30 10 L 36 18" stroke="currentColor" strokeWidth="0.8" opacity="0.45" fill="none" />
      {/* Water levels — rising toward the building */}
      <path d="M 4 34 Q 14 32 30 34 T 44 33" stroke="currentColor" strokeWidth="0.6" opacity="0.25" fill="none" />
      <path d="M 4 28 Q 16 25 30 28 T 44 27" stroke="currentColor" strokeWidth="0.9" opacity="0.45" fill="none" />
      <path d="M 4 22 Q 14 19 30 22 T 44 21" stroke="currentColor" strokeWidth="1.1" opacity="0.75" fill="none" />
      {/* Active: water rises further */}
      {active && (
        <g>
          <path d="M 4 18 Q 14 15 30 18 T 44 17" stroke="#1E88E5" strokeWidth="0.7" opacity="0.35" fill="none">
            <animate attributeName="d" dur="3s" repeatCount="indefinite"
              values="M 4 18 Q 14 15 30 18 T 44 17;M 4 16 Q 14 13 30 16 T 44 15;M 4 18 Q 14 15 30 18 T 44 17" />
          </path>
          <circle cx="30" cy="18" r="1.5" fill="#1E88E5" opacity="0.25" />
        </g>
      )}
    </svg>
  )
}

/* ─── LONGSOR — Slope with descending soil mass ──────────── */
export const LongsorSymbol = ({ active, size = 48 }: RiskSymbolProps) => {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className="transition-all duration-500">
      {/* Slope surface */}
      <line x1="6" y1="12" x2="42" y2="36" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      {/* Original ground layer (intact) */}
      <line x1="10" y1="16" x2="38" y2="32" stroke="currentColor" strokeWidth="0.4" opacity="0.15" />
      {/* Descending soil blocks — shifted down the slope */}
      <path d="M 8 16 L 16 22 L 12 26 L 4 20 Z" stroke="currentColor" strokeWidth="0.5" opacity="0.3" fill="none" />
      <path d="M 18 24 L 28 32 L 24 36 L 14 28 Z" stroke="currentColor" strokeWidth="1.1" opacity="0.75" fill="none" />
      <path d="M 28 32 L 38 40 L 34 44 L 24 36 Z" stroke="currentColor" strokeWidth="0.7" opacity="0.4" fill="none" />
      {/* Small fragments */}
      <circle cx="14" cy="24" r="1.2" stroke="currentColor" strokeWidth="0.4" opacity="0.2" />
      <circle cx="26" cy="34" r="1.5" stroke="currentColor" strokeWidth="0.4" opacity="0.25" />
      <circle cx="32" cy="38" r="1" stroke="currentColor" strokeWidth="0.35" opacity="0.15" />
      {/* Active: blocks slide further down */}
      {active && (
        <g>
          <path d="M 18 24 L 28 32 L 24 36 L 14 28 Z" stroke="#8D6E63" strokeWidth="0.4" opacity="0.25" fill="none">
            <animate attributeName="d" dur="3.5s" repeatCount="indefinite"
              values="M 18 24 L 28 32 L 24 36 L 14 28 Z;M 18 28 L 28 36 L 24 40 L 14 32 Z;M 18 24 L 28 32 L 24 36 L 14 28 Z" />
          </path>
          <circle cx="26" cy="34" r="1.5" fill="#8D6E63" opacity="0.3" />
          <circle cx="32" cy="38" r="1" fill="#8D6E63" opacity="0.15" />
        </g>
      )}
    </svg>
  )
}

/* ─── KARHUTLA — Flame contour with ground reference ──────── */
export const KarhutlaSymbol = ({ active, size = 48 }: RiskSymbolProps) => {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className="transition-all duration-500">
      {/* Ground / vegetation reference */}
      <line x1="8" y1="40" x2="40" y2="40" stroke="currentColor" strokeWidth="0.6" opacity="0.25" />
      <path d="M 8 40 L 10 36 L 14 38 L 16 34 L 20 36 L 22 32 L 26 34 L 28 30 L 32 32 L 34 28 L 38 30 L 40 40"
        stroke="currentColor" strokeWidth="0.5" opacity="0.2" fill="none" />
      <path d="M 12 38 Q 8 30 14 26 Q 10 22 18 18 Q 14 14 22 12"
        stroke="currentColor" strokeWidth="1" opacity="0.5" fill="none" />
      <path d="M 24 38 Q 20 30 26 26 Q 22 22 30 18 Q 26 14 34 12"
        stroke="currentColor" strokeWidth="1.2" opacity="0.8" fill="none" />
      <path d="M 32 38 Q 28 30 34 26 Q 30 22 38 18"
        stroke="currentColor" strokeWidth="0.8" opacity="0.35" fill="none" />
      {active && (
        <g>
          <path d="M 24 38 Q 20 30 26 26 Q 22 22 30 18 Q 26 14 34 12"
            stroke="#FF6F00" strokeWidth="0.4" opacity="0.25" fill="none">
            <animate attributeName="d" dur="3s" repeatCount="indefinite"
              values="M 24 38 Q 20 30 26 26 Q 22 22 30 18 Q 26 14 34 12;M 24 38 Q 18 28 26 24 Q 20 20 30 16 Q 24 12 34 10;M 24 38 Q 20 30 26 26 Q 22 22 30 18 Q 26 14 34 12" />
          </path>
          <circle cx="26" cy="20" r="1.5" fill="#FF6F00" opacity="0.4" />
          <circle cx="30" cy="16" r="1" fill="#FF6F00" opacity="0.25" />
        </g>
      )}
    </svg>
  )
}

/* ─── ERUPSI — Mountain with expanding plume ──────────────── */
export const ErupsiSymbol = ({ active, size = 48 }: RiskSymbolProps) => {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className="transition-all duration-500">
      <path d="M 6 42 L 24 18 L 42 42" stroke="currentColor" strokeWidth="1.1" opacity="0.7" fill="none" />
      <line x1="20" y1="22" x2="28" y2="22" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
      <path d="M 12 36 L 24 24 L 36 36" stroke="currentColor" strokeWidth="0.5" opacity="0.2" fill="none" />
      <path d="M 18 30 L 24 26 L 30 30" stroke="currentColor" strokeWidth="0.5" opacity="0.2" fill="none" />
      <path d="M 22 18 L 22 10" stroke="currentColor" strokeWidth="0.7" opacity="0.35" fill="none" />
      <path d="M 26 18 L 26 8" stroke="currentColor" strokeWidth="0.9" opacity="0.55" fill="none" />
      <path d="M 24 18 L 24 6" stroke="currentColor" strokeWidth="0.6" opacity="0.25" fill="none" />
      <path d="M 20 18 L 20 12" stroke="currentColor" strokeWidth="0.5" opacity="0.2" fill="none" />
      {active && (
        <g>
          <path d="M 26 18 L 26 8" stroke="#D32F2F" strokeWidth="0.3" opacity="0.2">
            <animate attributeName="d" dur="4s" repeatCount="indefinite"
              values="M 26 18 L 26 8;M 26 18 L 26 4;M 26 18 L 26 8" />
          </path>
          <path d="M 24 18 L 24 6" stroke="#D32F2F" strokeWidth="0.3" opacity="0.15">
            <animate attributeName="d" dur="4s" repeatCount="indefinite"
              values="M 24 18 L 24 6;M 24 18 L 24 2;M 24 18 L 24 6" />
          </path>
          <circle cx="26" cy="10" r="1.5" fill="#D32F2F" opacity="0.4" />
          <circle cx="24" cy="6" r="1" fill="#D32F2F" opacity="0.25" />
          <circle cx="22" cy="14" r="0.8" fill="#D32F2F" opacity="0.15" />
        </g>
      )}
    </svg>
  )
}

const SYMBOLS = [GempaSymbol, BanjirSymbol, LongsorSymbol, KarhutlaSymbol, ErupsiSymbol]
export default SYMBOLS
