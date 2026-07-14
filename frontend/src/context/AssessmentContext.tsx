import { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react'
import type { DisasterType, Region, SimpleQuestion, AssessmentResponse, ResultIntelligence } from '../types'
import { fetchQuestions, fetchRegions, fetchDisasterTypes } from '../services/knowledgeService'
import { processAssessment } from '../services/assessmentService'

type Step = 'select-region' | 'select-risks' | 'questions' | 'processing' | 'result'

export interface AnswerRecord {
  questionId: number
  questionText: string
  selectedValue: number
  selectedText: string
  hvcCategory: string
  disasterTypeId: number
}

export type RiskSelection = { id: number; code: string; name: string }

interface State {
  step: Step
  disasterTypes: DisasterType[]
  regions: Region[]
  selectedRegion: Region | null
  selectedRisks: RiskSelection[]
  questionsByRisk: Map<number, SimpleQuestion[]>
  questionQueue: SimpleQuestion[]
  currentQuestionIndex: number
  answerMap: Record<number, AnswerRecord>
  results: AssessmentResponse | null
  expandedResultIndex: number
  loading: boolean
  error: string | null
}

type Action =
  | { type: 'SET_DISASTER_TYPES'; payload: DisasterType[] }
  | { type: 'SET_REGIONS'; payload: Region[] }
  | { type: 'SELECT_REGION'; payload: Region }
  | { type: 'CONFIRM_REGION' }
  | { type: 'SET_QUESTIONS'; payload: { riskId: number; questions: SimpleQuestion[] }[] }
  | { type: 'SELECT_RISKS'; payload: RiskSelection[] }
  | { type: 'GENERATE_QUEUE' }
  | { type: 'NEXT_QUESTION' }
  | { type: 'PREV_QUESTION' }
  | { type: 'ANSWER_QUESTION'; payload: AnswerRecord }
  | { type: 'START_PROCESSING' }
  | { type: 'SET_RESULTS'; payload: AssessmentResponse }
  | { type: 'BACK_TO_RISKS' }
  | { type: 'EXPAND_RESULT'; payload: number }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' }

function generateQuestionQueue(
  selectedRisks: RiskSelection[],
  questionsByRisk: Map<number, SimpleQuestion[]>,
): SimpleQuestion[] {
  const queue: SimpleQuestion[] = []
  const seenIds = new Set<number>()
  for (const risk of selectedRisks) {
    const riskQuestions = questionsByRisk.get(risk.id) || []
    for (const q of riskQuestions) {
      if (seenIds.has(q.id)) continue
      queue.push(q)
      seenIds.add(q.id)
    }
  }
  return queue
}

function findQuestionById(
  questionId: number,
  questionQueue: SimpleQuestion[],
  questionsByRisk: Map<number, SimpleQuestion[]>,
): SimpleQuestion | undefined {
  const fromQueue = questionQueue.find(q => q.id === questionId)
  if (fromQueue) return fromQueue
  for (const [, questions] of questionsByRisk) {
    const found = questions.find(q => q.id === questionId)
    if (found) return found
  }
  return undefined
}

export function expandAnswerRecords(
  answerMap: Record<number, AnswerRecord>,
  selectedRisks: RiskSelection[],
  questionsByRisk: Map<number, SimpleQuestion[]>,
  questionQueue: SimpleQuestion[],
): AnswerRecord[] {
  const result: AnswerRecord[] = []
  for (const record of Object.values(answerMap)) {
    const question = findQuestionById(record.questionId, questionQueue, questionsByRisk)
    if (!question) continue
    if (question.shared_across_disasters) {
      for (const risk of selectedRisks) {
        const riskQuestions = questionsByRisk.get(risk.id) || []
        if (riskQuestions.some(q => q.id === record.questionId)) {
          result.push({ ...record, disasterTypeId: risk.id })
        }
      }
    } else {
      result.push(record)
    }
  }
  return result
}

const initialState: State = {
  step: 'select-region',
  disasterTypes: [],
  regions: [],
  selectedRegion: null,
  selectedRisks: [],
  questionsByRisk: new Map(),
  questionQueue: [],
  currentQuestionIndex: 0,
  answerMap: {},
  results: null,
  expandedResultIndex: 0,
  loading: false,
  error: null,
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_DISASTER_TYPES':
      return { ...state, disasterTypes: action.payload }
    case 'SET_REGIONS':
      return { ...state, regions: action.payload }
    case 'SELECT_REGION':
      return { ...state, selectedRegion: action.payload }
    case 'CONFIRM_REGION':
      return { ...state, step: 'select-risks' }
    case 'SELECT_RISKS':
      return { ...state, selectedRisks: action.payload }
    case 'SET_QUESTIONS': {
      const map = new Map(state.questionsByRisk)
      for (const item of action.payload) {
        map.set(item.riskId, item.questions)
      }
      return { ...state, questionsByRisk: map }
    }
    case 'GENERATE_QUEUE': {
      const queue = generateQuestionQueue(state.selectedRisks, state.questionsByRisk)
      return {
        ...state,
        questionQueue: queue,
        currentQuestionIndex: 0,
        step: 'questions',
      }
    }
    case 'ANSWER_QUESTION':
      return {
        ...state,
        answerMap: { ...state.answerMap, [action.payload.questionId]: action.payload },
      }
    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.min(state.currentQuestionIndex + 1, state.questionQueue.length - 1),
      }
    case 'PREV_QUESTION':
      return {
        ...state,
        currentQuestionIndex: Math.max(0, state.currentQuestionIndex - 1),
      }
    case 'BACK_TO_RISKS':
      return {
        ...state,
        step: 'select-risks',
        questionQueue: [],
        currentQuestionIndex: 0,
        answerMap: {},
      }
    case 'START_PROCESSING':
      return { ...state, step: 'processing', loading: true }
    case 'SET_RESULTS':
      return { ...state, results: action.payload, step: 'result', loading: false }
    case 'EXPAND_RESULT':
      return { ...state, expandedResultIndex: action.payload }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    case 'RESET':
      return { ...initialState, disasterTypes: state.disasterTypes, regions: state.regions }
    default:
      return state
  }
}

interface AssessmentContextValue {
  state: State
  dispatch: React.Dispatch<Action>
  initApp: () => Promise<void>
  submitAssessment: () => Promise<void>
  derivedAnswers: AnswerRecord[]
}

const AssessmentContext = createContext<AssessmentContextValue | null>(null)

export const AssessmentProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  const derivedAnswers = useMemo(
    () => expandAnswerRecords(state.answerMap, state.selectedRisks, state.questionsByRisk, state.questionQueue),
    [state.answerMap, state.selectedRisks, state.questionsByRisk, state.questionQueue],
  )

  const initApp = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const [types, regions] = await Promise.all([fetchDisasterTypes(), fetchRegions()])
      dispatch({ type: 'SET_DISASTER_TYPES', payload: types })
      dispatch({ type: 'SET_REGIONS', payload: regions })
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const submitAssessment = async () => {
    if (!state.selectedRegion) return
    dispatch({ type: 'START_PROCESSING' })
    try {
      const expandedAnswers = expandAnswerRecords(
        state.answerMap,
        state.selectedRisks,
        state.questionsByRisk,
        state.questionQueue,
      )
      const payload = {
        region_code: state.selectedRegion.code,
        disaster_type_ids: state.selectedRisks.map((r) => r.id),
        answers: expandedAnswers.map((a) => ({
          question_id: a.questionId,
          selected_option_value: a.selectedValue,
        })),
      }
      const response = await processAssessment(payload)
      dispatch({ type: 'SET_RESULTS', payload: response })
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message })
    }
  }

  return (
    <AssessmentContext.Provider value={{ state, dispatch, initApp, submitAssessment, derivedAnswers }}>
      {children}
    </AssessmentContext.Provider>
  )
}

export const useAssessment = () => {
  const ctx = useContext(AssessmentContext)
  if (!ctx) throw new Error('useAssessment must be used within AssessmentProvider')
  return ctx
}
