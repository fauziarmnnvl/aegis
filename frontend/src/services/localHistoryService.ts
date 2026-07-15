import type { HistoryItem } from '../types'

const STORAGE_KEY = 'aegis_history'

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveToHistory(item: HistoryItem): void {
  const history = getHistory()
  if (history.some(h => h.id === item.id)) {
    return
  }
  history.unshift(item)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 50)))
}

export function deleteHistoryItem(id: string): void {
  const history = getHistory().filter((h) => h.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY)
}
