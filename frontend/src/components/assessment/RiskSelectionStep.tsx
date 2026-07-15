import { GempaSymbol, BanjirSymbol, LongsorSymbol, KarhutlaSymbol, ErupsiSymbol } from '../RiskSymbols'
import type { DisasterType, SimpleQuestion } from '../../types'

interface RiskSelectionStepProps {
  disasterTypes: DisasterType[]
  selectedRisk: { id: number; code: string; name: string } | null
  questionsByRisk: Map<number, SimpleQuestion[]>
  onSetRisk: (risk: { id: number; code: string; name: string } | null) => void
  onContinue: () => void
  onReset: () => void
}

const symbolMap: Record<string, typeof GempaSymbol> = {
  GEMPA: GempaSymbol,
  BANJIR: BanjirSymbol,
  LONGSOR: LongsorSymbol,
  KARHUTLA: KarhutlaSymbol,
  ERUPSI: ErupsiSymbol,
}

const riskConfig: Record<string, { color: string; label: string }> = {
  GEMPA: { color: '#F43A09', label: 'Getaran dan kondisi bangunan' },
  BANJIR: { color: '#1E88E5', label: 'Genangan dan aliran air' },
  LONGSOR: { color: '#8D6E63', label: 'Lereng dan pergerakan tanah' },
  KARHUTLA: { color: '#FF6F00', label: 'Api, asap, dan kondisi sekitar' },
  ERUPSI: { color: '#D32F2F', label: 'Aktivitas gunung dan zona sekitar' },
}

const RiskSelectionStep = ({
  disasterTypes,
  selectedRisk,
  questionsByRisk,
  onSetRisk,
  onContinue,
  onReset,
}: RiskSelectionStepProps) => {
  const availableRisks = disasterTypes.filter((dt) => {
    const questions = questionsByRisk.get(dt.id)
    return questions && questions.length > 0
  })

  return (
    <div className="min-h-[80vh] px-4 py-12 max-w-3xl lg:max-w-[880px] mx-auto">
      {/* ─── Header ─────────────────────────────────────── */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-orange-primary uppercase tracking-wide mb-2">
          Langkah 2 dari 3
        </p>
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-h2 text-navy">Pilih Risiko</h1>
        </div>
        <p className="text-body text-navy-70 mt-2">
          Pilih satu jenis bencana yang ingin Anda analisis.
        </p>
      </div>

      {/* ─── Risk Cards Grid ────────────────────────────── */}
      <div className="flex flex-wrap justify-center gap-4">
        {availableRisks.map((dt) => {
          const isSelected = selectedRisk?.id === dt.id
          const cfg = riskConfig[dt.code] || riskConfig.GEMPA
          const SymbolComponent = symbolMap[dt.code] || GempaSymbol

          return (
            <button
              key={dt.id}
              onClick={() => onSetRisk(dt)}
              role="radio"
              aria-checked={isSelected}
              className={[
                'w-full md:w-[calc(50%-8px)] lg:w-[260px] min-h-[145px]',
                'p-4 rounded-xl border transition-all duration-200 text-left flex flex-col',
                isSelected
                  ? 'border-orange-primary bg-orange-pale/20 shadow-sm'
                  : 'border-border bg-bg-card hover:border-orange-light hover:bg-orange-pale/5',
              ].join(' ')}
            >
              {/* Top: symbol + check */}
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 flex items-center justify-center flex-shrink-0" style={{ color: cfg.color } as React.CSSProperties}>
                  <SymbolComponent size={44} active={isSelected} />
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full border-2 border-orange-primary flex items-center justify-center flex-shrink-0 mt-0.5 bg-orange-primary/10">
                    <svg className="w-2.5 h-2.5 text-orange-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Bottom: name + description */}
              <div className="mt-auto">
                <p className="text-sm font-semibold text-navy leading-snug">
                  {dt.name}
                </p>
                <p className="text-xs text-navy-40 mt-1 leading-relaxed">
                  {cfg.label}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* ─── Status ─────────────────────────────────────── */}
      <div className="mt-5 rounded-lg border border-border bg-bg-card px-4 py-3 text-sm text-navy-60">
        <span className="font-semibold text-navy">
          {!selectedRisk ? 'Belum ada risiko dipilih' : `Risiko terpilih: ${selectedRisk.name}`}
        </span>
      </div>

      {/* ─── Actions ────────────────────────────────────── */}
      <div className="flex gap-3 mt-6">
        {selectedRisk && (
          <button
            onClick={onReset}
            className="px-5 py-3 text-sm font-medium text-navy-70 border border-border rounded-lg hover:bg-bg-subtle transition-colors"
          >
            Batalkan Pilihan
          </button>
        )}
        <button
          onClick={onContinue}
          disabled={!selectedRisk}
          className="flex-1 py-3 bg-orange-primary text-white font-semibold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-primary/90 transition-colors"
        >
          {!selectedRisk ? 'Pilih satu risiko dulu' : 'Lanjut Penilaian'}
        </button>
      </div>
    </div>
  )
}

export default RiskSelectionStep
