import type { DisasterType, Region, SimpleQuestion } from '../types'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function fetchDisasterTypes(): Promise<DisasterType[]> {
  const res = await fetch(`${API}/disaster-types`)
  if (!res.ok) throw new Error('Gagal mengambil data jenis bencana')
  return res.json()
}

export async function fetchQuestions(disasterTypeId?: number): Promise<SimpleQuestion[]> {
  const url = disasterTypeId
    ? `${API}/simple-questions?disaster_type_id=${disasterTypeId}`
    : `${API}/simple-questions`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Gagal mengambil pertanyaan')
  return res.json()
}

export async function fetchRegions(): Promise<Region[]> {
  const res = await fetch(`${API}/regions`)
  if (!res.ok) throw new Error('Gagal mengambil data wilayah')
  return res.json()
}

export async function fetchRegionDetail(code: string): Promise<{ province: string; city_or_regency: string }> {
  const res = await fetch(`${API}/regions/${code}`)
  if (!res.ok) throw new Error('Gagal mengambil detail wilayah')
  return res.json()
}

export async function fetchProvinces(): Promise<string[]> {
  const res = await fetch(`${API}/regions/provinces`)
  if (!res.ok) throw new Error('Gagal mengambil provinsi')
  return res.json()
}
