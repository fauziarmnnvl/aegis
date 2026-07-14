// ─── Region ───────────────────────────────────────────────
export interface Region {
  code: string
  province: string
  city_or_regency: string
  city_type?: string | null
  baselines?: RegionBaseline[]
}

export interface RegionBaseline {
  disaster_type_id: number
  disaster_name: string
  baseline_hazard_score: number | null
  data_source_name: string | null
  data_source_type: string | null
  last_updated_at: string | null
}

// ─── Disaster Type ────────────────────────────────────────
export interface DisasterType {
  id: number
  code: string
  name: string
  description?: string
  status: string
}

// ─── Questions ────────────────────────────────────────────
export interface QuestionOption {
  id: number
  text: string
  mapped_value: number
}

export interface SimpleQuestion {
  id: number
  code: string
  disaster_type_id: number
  hvc_category: 'BAHAYA' | 'KERENTANAN' | 'KAPASITAS' | 'HAZARD' | 'VULNERABILITY' | 'CAPACITY'
  question_text: string
  shared_across_disasters: boolean
  options: QuestionOption[]
}

// ─── Assessment ───────────────────────────────────────────
export interface AnswerItem {
  question_id: number
  selected_option_value: number
}

export interface RiskCategoryDetail {
  code: string
  disaster_type_id: number
  name: string
  min_score: number
  max_score: number
  recommendation: string
  headline: string | null
  hero_description: string | null
  color: string | null
  icon: string | null
  badge: string | null
}

export interface DisasterResult {
  disaster_type_id: number
  disaster_name: string
  risk_index: number
  risk_category: RiskCategoryName
  risk_category_detail?: RiskCategoryDetail | null
  data_source: string | null
  data_source_updated: string | null
  intelligence: ResultIntelligence
}

export interface AssessmentResponse {
  results: DisasterResult[]
  assessment_id: string
}

export interface AssessmentRequest {
  region_code: string
  disaster_type_ids: number[]
  answers: AnswerItem[]
}

// ─── Risk ─────────────────────────────────────────────────
export type RiskCategoryName = 'Rendah' | 'Sedang' | 'Tinggi' | 'Sangat Tinggi'

export interface RiskCategory {
  code: string
  disaster_type_id: number
  name: RiskCategoryName
  min_score: number
  max_score: number
  recommendation: string
}

export const RISK_LEVELS: RiskCategoryName[] = [
  'Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi',
]

/** Maps backend risk_category (e.g. "RENDAH", "SANGAT_TINGGI") to display names */
const RISK_NAME_MAP: Record<string, RiskCategoryName> = {
  'RENDAH': 'Rendah',
  'SEDANG': 'Sedang',
  'TINGGI': 'Tinggi',
  'SANGAT_TINGGI': 'Sangat Tinggi',
  'Rendah': 'Rendah',
  'Sedang': 'Sedang',
  'Tinggi': 'Tinggi',
  'Sangat Tinggi': 'Sangat Tinggi',
}

export function normalizeRiskCategory(raw: string): RiskCategoryName {
  return RISK_NAME_MAP[raw] ?? 'Sedang'
}

// ─── History (localStorage) ───────────────────────────────
export interface HistoryAnswerRecord {
  questionId: number
  questionText: string
  selectedValue: number
  selectedText: string
  hvcCategory: string
  disasterTypeId: number
}

// ─── Result Intelligence ──────────────────────────────────────

export interface RegionalInsight {
  baseline_hazard: string
  historical_notes: string[]
  title: string
  summary: string
}

export interface Finding {
  category: string
  semantic_topic: string
  title: string
  description: string
  explanation_role: string
  severity: number
  source_question: string
  source_answer: string
  suggestion?: string | null
}

export interface Mitigation {
  semantic_key: string
  title: string
  why_important: string
  benefits: string
  first_step: string
  priority: number
  source_finding?: string
}

export interface Summary {
  hero_narrative: string
  executive_summary: string
}

export interface ResultIntelligence {
  risk_level: string
  risk_score: number
  regional_context: RegionalInsight
  key_findings: Finding[]
  protective_factors: Finding[]
  priority_mitigations: Mitigation[]
  summary: Summary
}

export interface HistoryItem {
  id: string
  date: string
  region_code: string
  region_name: string
  region_province: string
  disaster_types: number[]
  results: DisasterResult[]
  assessment_id: string
  answer_records: HistoryAnswerRecord[]
}

// ─── Admin ────────────────────────────────────────────────
export interface AdminUser {
  id: number
  name: string
  email: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  admin: AdminUser
}

// ─── Fuzzy (internal — for technical detail display) ─────
export interface VariableFuzzySet {
  name: string
  function_type: string
  points: number[]
}

export interface Variable {
  id: number
  code: string
  disaster_type_id: number
  name: string
  hvc_category: string
  fuzzy_sets: VariableFuzzySet[]
}

export interface Rule {
  code: string
  disaster_type_id: number
  bahaya_set: string
  kerentanan_set: string
  kapasitas_set: string
  output_fuzzy_set_id: number
  status?: string
}
