import type { AssessmentRequest, AssessmentResponse } from '../types'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function processAssessment(payload: AssessmentRequest): Promise<AssessmentResponse> {
  const res = await fetch(`${API}/assessments/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Gagal memproses penilaian' }))
    throw new Error(err.detail || 'Gagal memproses penilaian')
  }
  return res.json()
}

export async function exportPdf(payload: any): Promise<Blob> {
  const res = await fetch(`${API}/assessments/export-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    throw new Error('Gagal memproses laporan PDF')
  }
  return res.blob()
}
