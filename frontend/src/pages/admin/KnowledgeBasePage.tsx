import { useEffect, useState } from 'react'
import {
  listDisasterTypes, createDisasterType, updateDisasterType, deleteDisasterType,
  listVariables, createVariable, updateVariable, deleteVariable,
  listFuzzySets, createFuzzySet, updateFuzzySet, deleteFuzzySet,
  listRules, createRule, updateRule, deleteRule,
  listRiskCategories, createRiskCategory, updateRiskCategory, deleteRiskCategory,
  listQuestions, createQuestion, updateQuestion, deleteQuestion, updateQuestionOptions,
} from '../../services/adminDataService'

type Tab = 'types' | 'variables' | 'rules' | 'categories' | 'questions'

const TABS: { key: Tab; label: string }[] = [
  { key: 'types', label: 'Jenis Bencana' },
  { key: 'variables', label: 'Variabel & Himpunan' },
  { key: 'rules', label: 'Aturan' },
  { key: 'categories', label: 'Kategori & Rekomendasi' },
  { key: 'questions', label: 'Pertanyaan' },
]

const KnowledgeBasePage = () => {
  const [tab, setTab] = useState<Tab>('types')
  const [disasterTypes, setDisasterTypes] = useState<any[]>([])
  const [variables, setVariables] = useState<any[]>([])
  const [fuzzySets, setFuzzySets] = useState<any[]>([])
  const [rules, setRules] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDT, setSelectedDT] = useState<number | ''>('')

  const loadAll = async () => {
    setLoading(true)
    try {
      const [dt, v, fs, r, rc, q] = await Promise.all([
        listDisasterTypes(), listVariables(), listFuzzySets(),
        listRules(), listRiskCategories(), listQuestions(),
      ])
      setDisasterTypes(dt); setVariables(v); setFuzzySets(fs)
      setRules(r); setCategories(rc); setQuestions(q)
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const filteredDT = disasterTypes
  const filteredVars = selectedDT ? variables.filter((v) => v.disaster_type_id === selectedDT) : variables
  const filteredFS = selectedDT ? fuzzySets.filter((fs) => fs.disaster_type_id === selectedDT) : fuzzySets
  const filteredRules = selectedDT ? rules.filter((r) => r.disaster_type_id === selectedDT) : rules
  const filteredRC = selectedDT ? categories.filter((rc) => rc.disaster_type_id === selectedDT) : categories
  const filteredQ = selectedDT ? questions.filter((q) => q.disaster_type_id === selectedDT || q.shared_across_disasters) : questions

  const renderTable = (columns: string[], rows: any[], renderRow: (row: any) => any[], onDelete?: (id: number) => void) => (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/40 text-navy-40">
            {columns.map((c) => <th key={c} className="text-left px-3 py-2.5 font-medium whitespace-nowrap">{c}</th>)}
            {onDelete && <th className="px-3 py-2.5 w-16" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id || i} className="border-b border-border/20 hover:bg-bg-subtle/50">
              {renderRow(row).map((cell, j) => <td key={j} className="px-3 py-2.5 text-navy-70">{cell}</td>)}
              {onDelete && (
                <td className="px-3 py-2.5">
                  <button onClick={() => onDelete(row.id)} className="text-navy-30 hover:text-orange-primary transition-colors">Hapus</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  if (loading) return <div className="text-sm text-navy-40 py-8">Memuat...</div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-h2 text-navy">Basis Pengetahuan</h1>
        <p className="text-body text-navy-70 mt-1">Kelola data master sistem penilaian risiko</p>
      </div>

      {error && <p className="text-xs text-orange-primary mb-4">{error}</p>}

      {/* Filter by disaster type */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-xs text-navy-70 font-medium">Filter:</span>
        <select
          value={selectedDT}
          onChange={(e) => setSelectedDT(e.target.value ? Number(e.target.value) : '')}
          className="px-3 py-1.5 text-xs border border-border rounded-md bg-bg-card text-navy"
        >
          <option value="">Semua jenis bencana</option>
          {disasterTypes.map((dt) => <option key={dt.id} value={dt.id}>{dt.name}</option>)}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border/50 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
              tab === t.key ? 'border-orange-primary text-navy' : 'border-transparent text-navy-40 hover:text-navy-70'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Disaster Types */}
      {tab === 'types' && (
        <div>
          {renderTable(['Kode', 'Nama', 'Status'], filteredDT, (r) => [r.code, r.name, r.status])}
        </div>
      )}

      {/* Tab: Variables & Fuzzy Sets */}
      {tab === 'variables' && (
        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-navy mb-3">Variabel</h3>
            {renderTable(['Kode', 'Nama', 'Kategori HVC', 'Jenis Bencana'], filteredVars, (r) => [
              r.code, r.name, r.hvc_category,
              disasterTypes.find((dt) => dt.id === r.disaster_type_id)?.name || '-',
            ])}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy mb-3">Himpunan Fuzzy</h3>
            {renderTable(['Nama', 'Tipe', 'Titik', 'Jenis Bencana'], filteredFS, (r) => [
              r.name, r.function_type, Array.isArray(r.points) ? r.points.join(', ') : r.points,
              disasterTypes.find((dt) => dt.id === r.disaster_type_id)?.name || '-',
            ])}
          </div>
        </div>
      )}

      {/* Tab: Rules */}
      {tab === 'rules' && (
        <div>
          {renderTable(['Kode', 'Bahaya', 'Kerentanan', 'Kapasitas', 'Output', 'Status'], filteredRules, (r) => [
            r.code, r.bahaya_set, r.kerentanan_set, r.kapasitas_set, r.output_fuzzy_set_id, r.status,
          ])}
          <p className="text-xs text-navy-40 mt-3">{filteredRules.length} aturan ditampilkan</p>
        </div>
      )}

      {/* Tab: Categories */}
      {tab === 'categories' && (
        <div>
          {renderTable(['Kode', 'Nama', 'Min', 'Max', 'Rekomendasi'], filteredRC, (r) => [
            r.code, r.name, r.min_score, r.max_score,
            r.recommendation ? r.recommendation.substring(0, 60) + '...' : '-',
          ])}
        </div>
      )}

      {/* Tab: Questions */}
      {tab === 'questions' && (
        <div>
          {renderTable(
            ['Kode', 'Pertanyaan', 'Kategori HVC', 'Shared', 'Status', 'Opsi'],
            filteredQ,
            (r) => [
              r.code,
              r.question_text.length > 50 ? r.question_text.substring(0, 50) + '...' : r.question_text,
              r.hvc_category,
              r.shared_across_disasters ? 'Ya' : 'Tidak',
              r.status,
              r.options?.length || 0,
            ],
          )}
        </div>
      )}
    </div>
  )
}

export default KnowledgeBasePage
