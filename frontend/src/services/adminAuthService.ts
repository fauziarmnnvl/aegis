import type { AdminUser } from '../types'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

let _token: string | null = localStorage.getItem('aegis_admin_token')
let _user: AdminUser | null = null

export function getToken(): string | null {
  return _token
}

export function setToken(token: string | null) {
  _token = token
  if (token) {
    localStorage.setItem('aegis_admin_token', token)
  } else {
    localStorage.removeItem('aegis_admin_token')
  }
}

export function isLoggedIn(): boolean {
  return !!_token
}

export async function login(email: string, password: string): Promise<{ token: string; admin: AdminUser }> {
  const res = await fetch(`${API}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Login gagal' }))
    throw new Error(err.detail || 'Login gagal')
  }
  const data = await res.json()
  setToken(data.access_token)
  _user = data.admin
  return data
}

export async function fetchMe(): Promise<AdminUser> {
  const res = await fetch(`${API}/admin/me`, {
    headers: { Authorization: `Bearer ${_token}` },
  })
  if (!res.ok) throw new Error('Sesi tidak valid')
  const data = await res.json()
  _user = data
  return data
}

export function logout() {
  setToken(null)
  _user = null
}

export async function updateProfile(data: { name?: string; email?: string }): Promise<AdminUser> {
  const res = await fetch(`${API}/admin/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${_token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Gagal memperbarui profil')
  return res.json()
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await fetch(`${API}/admin/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${_token}` },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Gagal mengubah password' }))
    throw new Error(err.detail || 'Gagal mengubah password')
  }
}
