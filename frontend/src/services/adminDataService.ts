import { getToken } from './adminAuthService'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function headers() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...options, headers: { ...headers(), ...options?.headers } })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request gagal' }))
    throw new Error(err.detail || 'Request gagal')
  }
  return res.json()
}

// Disaster Types
export const listDisasterTypes = () => request<any[]>(`${API}/admin/disaster-types`)
export const createDisasterType = (data: any) => request<any>(`${API}/admin/disaster-types`, { method: 'POST', body: JSON.stringify(data) })
export const updateDisasterType = (id: number, data: any) => request<any>(`${API}/admin/disaster-types/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteDisasterType = (id: number) => request<any>(`${API}/admin/disaster-types/${id}`, { method: 'DELETE' })

// Variables
export const listVariables = (dtid?: number) => request<any[]>(`${API}/admin/variables${dtid ? `?disaster_type_id=${dtid}` : ''}`)
export const createVariable = (data: any) => request<any>(`${API}/admin/variables`, { method: 'POST', body: JSON.stringify(data) })
export const updateVariable = (id: number, data: any) => request<any>(`${API}/admin/variables/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteVariable = (id: number) => request<any>(`${API}/admin/variables/${id}`, { method: 'DELETE' })

// Fuzzy Sets
export const listFuzzySets = (dtid?: number) => request<any[]>(`${API}/admin/fuzzy-sets${dtid ? `?disaster_type_id=${dtid}` : ''}`)
export const createFuzzySet = (data: any) => request<any>(`${API}/admin/fuzzy-sets`, { method: 'POST', body: JSON.stringify(data) })
export const updateFuzzySet = (id: number, data: any) => request<any>(`${API}/admin/fuzzy-sets/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteFuzzySet = (id: number) => request<any>(`${API}/admin/fuzzy-sets/${id}`, { method: 'DELETE' })

// Rules
export const listRules = (dtid?: number) => request<any[]>(`${API}/admin/rules${dtid ? `?disaster_type_id=${dtid}` : ''}`)
export const createRule = (data: any) => request<any>(`${API}/admin/rules`, { method: 'POST', body: JSON.stringify(data) })
export const updateRule = (id: number, data: any) => request<any>(`${API}/admin/rules/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteRule = (id: number) => request<any>(`${API}/admin/rules/${id}`, { method: 'DELETE' })

// Risk Categories
export const listRiskCategories = (dtid?: number) => request<any[]>(`${API}/admin/risk-categories${dtid ? `?disaster_type_id=${dtid}` : ''}`)
export const createRiskCategory = (data: any) => request<any>(`${API}/admin/risk-categories`, { method: 'POST', body: JSON.stringify(data) })
export const updateRiskCategory = (id: number, data: any) => request<any>(`${API}/admin/risk-categories/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteRiskCategory = (id: number) => request<any>(`${API}/admin/risk-categories/${id}`, { method: 'DELETE' })

// Questions
export const listQuestions = (dtid?: number) => request<any[]>(`${API}/admin/questions${dtid ? `?disaster_type_id=${dtid}` : ''}`)
export const createQuestion = (data: any) => request<any>(`${API}/admin/questions`, { method: 'POST', body: JSON.stringify(data) })
export const updateQuestion = (id: number, data: any) => request<any>(`${API}/admin/questions/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const updateQuestionOptions = (id: number, options: any[]) => request<any>(`${API}/admin/questions/${id}/options`, { method: 'PUT', body: JSON.stringify({ options }) })
export const deleteQuestion = (id: number) => request<any>(`${API}/admin/questions/${id}`, { method: 'DELETE' })

// Regions
export const listAdminRegions = () => request<any[]>(`${API}/admin/regions`)
export const updateRegion = (code: string, data: any) => request<any>(`${API}/admin/regions/${code}`, { method: 'PUT', body: JSON.stringify(data) })

// Assessments
export const listAssessments = () => request<any[]>(`${API}/admin/assessments`)
export const deleteAssessment = (id: number) => request<any>(`${API}/admin/assessments/${id}`, { method: 'DELETE' })
